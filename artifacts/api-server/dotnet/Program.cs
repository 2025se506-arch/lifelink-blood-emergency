using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text;
using LifeLink.Api;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    options.SerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("lifeLink", policy => policy
        .AllowAnyOrigin()
        .AllowAnyHeader()
        .AllowAnyMethod());
});
builder.Services.AddHttpClient<HealthAssistantService>();
builder.Services.AddHttpClient();
builder.Services.AddSingleton<LifeLinkDb>();
builder.Services.AddSingleton<EmailNotificationService>();
builder.Services.AddSingleton<ReplitOidcService>();

// Google-only sign-in: the frontend uses Google Identity Services to obtain a
// Google ID token, we verify it server-side, then issue our own short-lived
// app session token (below) — no third-party auth provider is involved.
const string AppJwtIssuer = "lifelink-app";
const string AppJwtAudience = "lifelink-app";

HashSet<string> AdminEmails = new(StringComparer.OrdinalIgnoreCase)
{
    "muzammilzahid010@gmail.com",
    "themustafatalks@gmail.com",
};
const string SessionCookieName = "ll_session";

var sessionSecret = Environment.GetEnvironmentVariable("SESSION_SECRET");
if (string.IsNullOrWhiteSpace(sessionSecret))
    throw new InvalidOperationException("SESSION_SECRET environment variable is required to sign session tokens.");
var appSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(sessionSecret));

var googleClientId = Environment.GetEnvironmentVariable("GOOGLE_CLIENT_ID");
var googleClientSecret = Environment.GetEnvironmentVariable("GOOGLE_CLIENT_SECRET");
if (string.IsNullOrWhiteSpace(googleClientId))
    Console.WriteLine("GOOGLE_CLIENT_ID is not configured; Google sign-in will not work until it is set.");

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // Prevent .NET from remapping standard JWT claim names (sub → NameIdentifier, etc.)
        // Without this, FindFirst("sub") returns null even when auth succeeds.
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = appSigningKey,
            ValidateIssuer = true,
            ValidIssuer = AppJwtIssuer,
            ValidateAudience = true,
            ValidAudience = AppJwtAudience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(60),
        };
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                if (string.IsNullOrWhiteSpace(context.Token)
                    && context.Request.Cookies.TryGetValue(SessionCookieName, out var session)
                    && !string.IsNullOrWhiteSpace(session))
                {
                    context.Token = session;
                }
                return Task.CompletedTask;
            },
            OnAuthenticationFailed = context =>
            {
                context.HttpContext.RequestServices
                    .GetRequiredService<ILoggerFactory>()
                    .CreateLogger("AppAuthentication")
                    .LogWarning("Session token validation failed: {Message}", context.Exception.Message);
                return Task.CompletedTask;
            },
        };
    });
builder.Services.AddAuthorization();

if (args.Contains("--seed-hospitals", StringComparer.OrdinalIgnoreCase))
{
    var seeded = await new LifeLinkDb().SeedHospitalsAsync();
    Console.WriteLine($"Seeded {seeded} hospital records.");
    return;
}

var app = builder.Build();
app.UseForwardedHeaders(new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto | ForwardedHeaders.XForwardedHost,
});
app.UseCors("lifeLink");


app.UseAuthentication();
app.UseAuthorization();

// Run schema migration in the background so the server starts listening immediately.
// Blocking on DB before app.Run() prevents port 8080 from opening within the deployment
// health-check window if the Supabase connection is slow at cold-start.
_ = Task.Run(async () =>
{
    try
    {
        await app.Services.GetRequiredService<LifeLinkDb>().EnsureApplicationSchemaAsync();
        app.Logger.LogInformation("Application schema verified.");
    }
    catch (Exception exception)
    {
        app.Logger.LogWarning(exception, "LifeLink support tables could not be verified at startup.");
    }
});



app.MapGet("/api/healthz", () => Results.Ok(new { status = "ok" }));

// ── Replit Auth (OpenID Connect with PKCE S256) ─────────────────────────────
app.MapGet("/api/login", async (HttpContext context, ReplitOidcService oidc) =>
{
    var clientId = oidc.GetClientId();
    if (string.IsNullOrWhiteSpace(clientId))
        return Results.Json(new { error = "Authentication is not configured (missing REPL_ID)." }, statusCode: 503);

    var discovery = await oidc.GetDiscoveryAsync(context.RequestAborted);
    var origin = ReplitOidcService.GetOrigin(context);
    var callbackUrl = $"{origin}/api/callback";
    var returnTo = ReplitOidcService.GetSafeReturnTo(context.Request.Query["returnTo"].FirstOrDefault(), "/dashboard");

    var state = ReplitOidcService.RandomBase64Url(32);
    var nonce = ReplitOidcService.RandomBase64Url(32);
    var (codeVerifier, codeChallenge) = ReplitOidcService.CreatePkcePair();

    var cookieOptions = new CookieOptions
    {
        HttpOnly = true,
        Secure = origin.StartsWith("https://", StringComparison.OrdinalIgnoreCase),
        SameSite = SameSiteMode.Lax,
        MaxAge = TimeSpan.FromMinutes(10),
        Path = "/",
    };
    context.Response.Cookies.Append("ll_oidc_state", state, cookieOptions);
    context.Response.Cookies.Append("ll_oidc_nonce", nonce, cookieOptions);
    context.Response.Cookies.Append("ll_oidc_verifier", codeVerifier, cookieOptions);
    context.Response.Cookies.Append("ll_oidc_return_to", returnTo, cookieOptions);

    var authUrl = discovery.AuthorizationEndpoint
        + $"?client_id={Uri.EscapeDataString(clientId)}"
        + $"&redirect_uri={Uri.EscapeDataString(callbackUrl)}"
        + "&response_type=code"
        + $"&scope={Uri.EscapeDataString("openid email profile offline_access")}"
        + $"&code_challenge={Uri.EscapeDataString(codeChallenge)}"
        + "&code_challenge_method=S256"
        + $"&prompt={Uri.EscapeDataString("login consent")}"
        + $"&state={Uri.EscapeDataString(state)}"
        + $"&nonce={Uri.EscapeDataString(nonce)}";

    return Results.Redirect(authUrl);
});

app.MapGet("/api/callback", async (HttpContext context, IHttpClientFactory clients, ReplitOidcService oidc, LifeLinkDb db) =>
{
    var clientId = oidc.GetClientId();
    if (string.IsNullOrWhiteSpace(clientId))
        return Results.Redirect("/sign-in?error=auth_not_configured");

    var code = context.Request.Query["code"].FirstOrDefault();
    var state = context.Request.Query["state"].FirstOrDefault();
    context.Request.Cookies.TryGetValue("ll_oidc_state", out var expectedState);
    context.Request.Cookies.TryGetValue("ll_oidc_nonce", out var expectedNonce);
    context.Request.Cookies.TryGetValue("ll_oidc_verifier", out var codeVerifier);
    context.Request.Cookies.TryGetValue("ll_oidc_return_to", out var rawReturnTo);

    var clearOpts = new CookieOptions { Path = "/" };
    context.Response.Cookies.Delete("ll_oidc_state", clearOpts);
    context.Response.Cookies.Delete("ll_oidc_nonce", clearOpts);
    context.Response.Cookies.Delete("ll_oidc_verifier", clearOpts);
    context.Response.Cookies.Delete("ll_oidc_return_to", clearOpts);

    if (string.IsNullOrWhiteSpace(code)
        || string.IsNullOrWhiteSpace(state)
        || string.IsNullOrWhiteSpace(expectedState)
        || string.IsNullOrWhiteSpace(codeVerifier)
        || !System.Security.Cryptography.CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(state), Encoding.UTF8.GetBytes(expectedState)))
    {
        return Results.Redirect("/sign-in?error=oauth_state");
    }

    try
    {
        var discovery = await oidc.GetDiscoveryAsync(context.RequestAborted);
        var origin = ReplitOidcService.GetOrigin(context);
        var callbackUrl = $"{origin}/api/callback";

        var client = clients.CreateClient();
        var tokenResponse = await client.PostAsync(discovery.TokenEndpoint,
            new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["grant_type"] = "authorization_code",
                ["code"] = code,
                ["redirect_uri"] = callbackUrl,
                ["client_id"] = clientId,
                ["code_verifier"] = codeVerifier,
            }), context.RequestAborted);

        if (!tokenResponse.IsSuccessStatusCode)
        {
            app.Logger.LogWarning("OIDC token exchange failed with status {Status}", (int)tokenResponse.StatusCode);
            return Results.Redirect("/sign-in?error=token_exchange");
        }

        using var tokenJson = JsonDocument.Parse(await tokenResponse.Content.ReadAsStringAsync(context.RequestAborted));
        if (!tokenJson.RootElement.TryGetProperty("id_token", out var idTokenElement)
            || string.IsNullOrWhiteSpace(idTokenElement.GetString()))
        {
            return Results.Redirect("/sign-in?error=missing_token");
        }

        var user = await oidc.ValidateIdTokenAsync(
            idTokenElement.GetString()!,
            expectedNonce,
            discovery,
            clientId,
            context.RequestAborted);

        await db.UpsertAppUserAsync(user.Sub, user.Email, user.FullName, user.Picture);

        var claims = new List<Claim> { new("sub", user.Sub) };
        if (!string.IsNullOrWhiteSpace(user.Email)) claims.Add(new Claim("email", user.Email));
        if (!string.IsNullOrWhiteSpace(user.FullName)) claims.Add(new Claim("name", user.FullName));
        if (!string.IsNullOrWhiteSpace(user.FirstName)) claims.Add(new Claim("first_name", user.FirstName));
        if (!string.IsNullOrWhiteSpace(user.LastName)) claims.Add(new Claim("last_name", user.LastName));
        if (!string.IsNullOrWhiteSpace(user.Picture)) claims.Add(new Claim("picture", user.Picture));

        var expires = DateTime.UtcNow.AddDays(30);
        var tokenHandler = new JwtSecurityTokenHandler();
        var sessionToken = tokenHandler.CreateJwtSecurityToken(
            issuer: AppJwtIssuer,
            audience: AppJwtAudience,
            subject: new ClaimsIdentity(claims),
            expires: expires,
            signingCredentials: new SigningCredentials(appSigningKey, SecurityAlgorithms.HmacSha256));

        context.Response.Cookies.Append(SessionCookieName, tokenHandler.WriteToken(sessionToken), new CookieOptions
        {
            HttpOnly = true,
            Secure = origin.StartsWith("https://", StringComparison.OrdinalIgnoreCase),
            SameSite = SameSiteMode.Lax,
            Expires = expires,
            Path = "/",
        });

        var returnTo = ReplitOidcService.GetSafeReturnTo(rawReturnTo, "/dashboard");
        return Results.Redirect(returnTo);
    }
    catch (Exception ex)
    {
        app.Logger.LogWarning(ex, "OIDC callback authentication failed.");
        return Results.Redirect("/sign-in?error=auth_failed");
    }
});

app.MapGet("/api/auth/user", (HttpContext context) =>
{
    var userId = RequireUserId(context);
    if (userId is null)
        return Results.Ok(new { user = (object?)null });

    return Results.Ok(new
    {
        user = new
        {
            id = userId,
            email = UserEmail(context),
            firstName = context.User.FindFirst("first_name")?.Value,
            lastName = context.User.FindFirst("last_name")?.Value,
            name = context.User.FindFirst("name")?.Value,
            profileImageUrl = context.User.FindFirst("picture")?.Value,
            picture = context.User.FindFirst("picture")?.Value,
        }
    });
});

app.MapGet("/api/logout", async (HttpContext context, ReplitOidcService oidc) =>
{
    context.Response.Cookies.Delete(SessionCookieName, new CookieOptions { Path = "/" });
    var returnTo = ReplitOidcService.GetSafeReturnTo(context.Request.Query["returnTo"].FirstOrDefault(), "/");
    var origin = ReplitOidcService.GetOrigin(context);
    var postLogoutRedirectUrl = $"{origin}{returnTo}";

    try
    {
        var clientId = oidc.GetClientId();
        var discovery = await oidc.GetDiscoveryAsync(context.RequestAborted);
        if (!string.IsNullOrWhiteSpace(clientId) && !string.IsNullOrWhiteSpace(discovery.EndSessionEndpoint))
        {
            var endSessionUrl = discovery.EndSessionEndpoint
                + $"?client_id={Uri.EscapeDataString(clientId)}"
                + $"&post_logout_redirect_uri={Uri.EscapeDataString(postLogoutRedirectUrl)}";
            return Results.Redirect(endSessionUrl);
        }
    }
    catch (Exception ex)
    {
        app.Logger.LogWarning(ex, "Could not resolve OIDC end_session_endpoint; falling back to local redirect.");
    }

    return Results.Redirect(returnTo);
});

// ── Google OAuth authentication ─────────────────────────────────────────────
app.MapGet("/api/auth/google/start", (HttpContext context) =>
{
    if (string.IsNullOrWhiteSpace(googleClientId) || string.IsNullOrWhiteSpace(googleClientSecret))
        return Results.Json(new { error = "Google sign-in is not configured." }, statusCode: 503);

    var state = Convert.ToHexString(System.Security.Cryptography.RandomNumberGenerator.GetBytes(24));
    context.Response.Cookies.Append("ll_oauth_state", state, new CookieOptions
    {
        HttpOnly = true, Secure = true, SameSite = SameSiteMode.Lax,
        MaxAge = TimeSpan.FromMinutes(10), Path = "/",
    });
    var callback = $"{context.Request.Scheme}://{context.Request.Host}/api/auth/google/callback";
    var url = "https://accounts.google.com/o/oauth2/v2/auth"
        + $"?client_id={Uri.EscapeDataString(googleClientId)}"
        + $"&redirect_uri={Uri.EscapeDataString(callback)}"
        + "&response_type=code&scope=openid%20email%20profile"
        + $"&state={Uri.EscapeDataString(state)}&prompt=select_account";
    return Results.Redirect(url);
});

app.MapGet("/api/auth/google/callback", async (HttpContext context, IHttpClientFactory clients, LifeLinkDb db) =>
{
    var code = context.Request.Query["code"].FirstOrDefault();
    var state = context.Request.Query["state"].FirstOrDefault();
    context.Request.Cookies.TryGetValue("ll_oauth_state", out var expectedState);
    context.Response.Cookies.Delete("ll_oauth_state", new CookieOptions { Path = "/" });
    if (string.IsNullOrWhiteSpace(code) || string.IsNullOrWhiteSpace(state)
        || string.IsNullOrWhiteSpace(expectedState)
        || !System.Security.Cryptography.CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(state), Encoding.UTF8.GetBytes(expectedState)))
        return Results.Redirect("/sign-in?error=oauth_state");

    var callback = $"{context.Request.Scheme}://{context.Request.Host}/api/auth/google/callback";
    var client = clients.CreateClient();
    var tokenResponse = await client.PostAsync("https://oauth2.googleapis.com/token",
        new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["code"] = code,
            ["client_id"] = googleClientId!,
            ["client_secret"] = googleClientSecret!,
            ["redirect_uri"] = callback,
            ["grant_type"] = "authorization_code",
        }));
    if (!tokenResponse.IsSuccessStatusCode)
        return Results.Redirect("/sign-in?error=token_exchange");

    using var tokenJson = JsonDocument.Parse(await tokenResponse.Content.ReadAsStringAsync());
    if (!tokenJson.RootElement.TryGetProperty("access_token", out var accessTokenElement))
        return Results.Redirect("/sign-in?error=missing_token");
    var request = new HttpRequestMessage(HttpMethod.Get, "https://openidconnect.googleapis.com/v1/userinfo");
    request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessTokenElement.GetString());
    var userResponse = await client.SendAsync(request);
    if (!userResponse.IsSuccessStatusCode)
        return Results.Redirect("/sign-in?error=userinfo");
    using var userJson = JsonDocument.Parse(await userResponse.Content.ReadAsStringAsync());
    var root = userJson.RootElement;
    var payload = new GooglePayload(
        root.GetProperty("sub").GetString()!,
        root.TryGetProperty("email", out var email) ? email.GetString() : null,
        root.TryGetProperty("name", out var name) ? name.GetString() : null,
        root.TryGetProperty("picture", out var picture) ? picture.GetString() : null);

    await db.UpsertAppUserAsync(payload.Sub, payload.Email, payload.Name, payload.Picture);

    var claims = new List<Claim> { new("sub", payload.Sub) };
    if (!string.IsNullOrWhiteSpace(payload.Email)) claims.Add(new Claim("email", payload.Email));
    if (!string.IsNullOrWhiteSpace(payload.Name)) claims.Add(new Claim("name", payload.Name));
    if (!string.IsNullOrWhiteSpace(payload.Picture)) claims.Add(new Claim("picture", payload.Picture));

    var expires = DateTime.UtcNow.AddDays(30);
    var tokenHandler = new JwtSecurityTokenHandler();
    var token = tokenHandler.CreateJwtSecurityToken(
        issuer: AppJwtIssuer,
        audience: AppJwtAudience,
        subject: new ClaimsIdentity(claims),
        expires: expires,
        signingCredentials: new SigningCredentials(appSigningKey, SecurityAlgorithms.HmacSha256));

    context.Response.Cookies.Append(SessionCookieName, tokenHandler.WriteToken(token), new CookieOptions
    {
        HttpOnly = true,
        Secure = true,
        SameSite = SameSiteMode.Lax,
        Expires = expires,
        Path = "/",
    });

    return Results.Redirect("/dashboard");
});

app.MapGet("/api/auth/session", (HttpContext context) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    return Results.Ok(new
    {
        user = new
        {
            id = userId,
            email = UserEmail(context),
            name = context.User.FindFirst("name")?.Value,
            picture = context.User.FindFirst("picture")?.Value,
        }
    });
});

app.MapPost("/api/auth/logout", (HttpContext context) =>
{
    context.Response.Cookies.Delete(SessionCookieName, new CookieOptions { Path = "/" });
    return Results.NoContent();
});

app.MapGet("/api/healthz/database", async (LifeLinkDb db) =>
{
    var result = await db.CheckHealthAsync();
    return result.Ok
        ? Results.Ok(new { status = "ok", provider = result.Provider })
        : Results.Json(new { status = "error", provider = result.Provider }, statusCode: 503);
});

app.MapGet("/api/donors", async (HttpRequest request, LifeLinkDb db) =>
{
    var donors = await db.ListDonorsAsync(
        request.Query["bloodGroup"].FirstOrDefault(),
        request.Query["city"].FirstOrDefault(),
        ParseBoolean(request.Query["available"].FirstOrDefault()));
    return Results.Ok(donors);
});

app.MapGet("/api/donors/{donorId:guid}", async (Guid donorId, LifeLinkDb db) =>
{
    var donor = await db.GetDonorAsync(donorId);
    return donor is null ? Results.NotFound(new { error = "Donor not found" }) : Results.Ok(donor);
});

app.MapGet("/api/requests", async (HttpRequest request, LifeLinkDb db) =>
{
    var requests = await db.ListRequestsAsync(
        request.Query["city"].FirstOrDefault(),
        request.Query["emergencyLevel"].FirstOrDefault());
    return Results.Ok(requests);
});

app.MapGet("/api/hospitals", async (HttpRequest request, LifeLinkDb db) =>
{
    return Results.Ok(await db.ListHospitalsAsync(
        request.Query["city"].FirstOrDefault(),
        request.Query["kind"].FirstOrDefault()));
});

app.MapPatch("/api/hospitals/{hospitalId:guid}/availability", async (
    Guid hospitalId, HttpContext context, HospitalAvailabilityInput input, LifeLinkDb db) =>
{
    if (RequireUserId(context) is null) return Results.Unauthorized();
    if (input.BedsAvailable is < 0)
        return Results.BadRequest(new { error = "Available beds cannot be negative." });
    var hospital = await db.UpdateHospitalAvailabilityAsync(hospitalId, input);
    return hospital is null ? Results.NotFound(new { error = "Hospital not found." }) : Results.Ok(hospital);
});

app.MapGet("/api/elder/medicines", async (HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    return userId is null ? Results.Unauthorized() : Results.Ok(await db.ListMedicineRemindersAsync(userId));
});

app.MapPost("/api/elder/medicines", async (HttpContext context, MedicineReminderInput input, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (string.IsNullOrWhiteSpace(input.Name) || string.IsNullOrWhiteSpace(input.Dosage)
        || string.IsNullOrWhiteSpace(input.ScheduleTime))
        return Results.BadRequest(new { error = "Medicine name, dosage, and schedule time are required." });
    return Results.Created("/api/elder/medicines", await db.AddMedicineReminderAsync(userId, input));
});

app.MapPatch("/api/elder/medicines/{reminderId:guid}", async (
    Guid reminderId, HttpContext context, MedicineReminderUpdateInput input, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var medicine = await db.UpdateMedicineReminderAsync(reminderId, userId, input);
    return medicine is null ? Results.NotFound(new { error = "Medicine reminder not found." }) : Results.Ok(medicine);
});

app.MapPost("/api/elder/medicines/{reminderId:guid}/taken", async (
    Guid reminderId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var medicine = await db.MarkMedicineTakenAsync(reminderId, userId);
    return medicine is null ? Results.NotFound(new { error = "Medicine reminder not found." }) : Results.Ok(medicine);
});

app.MapDelete("/api/elder/medicines/{reminderId:guid}", async (
    Guid reminderId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var deleted = await db.DeleteMedicineReminderAsync(reminderId, userId);
    return deleted ? Results.NoContent() : Results.NotFound(new { error = "Medicine reminder not found." });
});

app.MapPost("/api/elder/medicines/{reminderId:guid}/missed", async (
    Guid reminderId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var recipients = await db.MarkMedicineMissedAsync(reminderId, userId);
    return Results.Ok(new { status = "MISSED", recipients });
});

app.MapGet("/api/family", async (HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    return userId is null ? Results.Unauthorized() : Results.Ok(await db.ListFamilyMembersAsync(userId));
});

app.MapPost("/api/family", async (HttpContext context, FamilyMemberInput input, LifeLinkDb db, EmailNotificationService emailSvc) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (string.IsNullOrWhiteSpace(input.Name) || string.IsNullOrWhiteSpace(input.Relation))
        return Results.BadRequest(new { error = "Family member name and relation are required." });
    var member = await db.AddFamilyMemberAsync(userId, input);
    if (!string.IsNullOrWhiteSpace(input.Email))
    {
        var senderName = UserDisplayName(context);
        var appUrl = GetAppUrl(context);
        _ = emailSvc.SendFamilyInviteEmailAsync(input.Email.Trim(), input.Name.Trim(), senderName, appUrl);
    }
    return Results.Created("/api/family", member);
});

app.MapPatch("/api/family/{memberId:guid}", async (
    Guid memberId, HttpContext context, FamilyMemberUpdateInput input, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var member = await db.UpdateFamilyMemberAsync(memberId, userId, input);
    return member is null ? Results.NotFound(new { error = "Family member not found." }) : Results.Ok(member);
});

app.MapGet("/api/family/alerts", async (HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    return userId is null ? Results.Unauthorized() : Results.Ok(await db.ListFamilyAlertsAsync(userId));
});

app.MapPost("/api/family/sos", async (HttpContext context, SosInput input, LifeLinkDb db, EmailNotificationService emailSvc) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var result = await db.TriggerSosAsync(userId, input);
    var members = await db.ListFamilyMembersAsync(userId);
    var senderName = UserDisplayName(context);
    var appUrl = GetAppUrl(context);
    var locationShared = input.ShareLocation && input.Latitude.HasValue && input.Longitude.HasValue;
    var emailTasks = members
        .Where(m => !string.IsNullOrWhiteSpace(m.Email) && m.AlertsEnabled)
        .Select(m => emailSvc.SendSosEmailAsync(
            m.Email!, m.Name, senderName, locationShared, appUrl,
            locationShared ? input.Latitude : null,
            locationShared ? input.Longitude : null));
    await Task.WhenAll(emailTasks);
    return Results.Ok(result);
});

app.MapPost("/api/family/call", async (HttpContext context, FamilyCallInput input, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    return userId is null ? Results.Unauthorized() : Results.Ok(await db.StartFamilyCallAsync(userId, input));
});

app.MapGet("/api/dashboard", async (HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    return Results.Ok(await db.GetDashboardAsync(userId));
});

app.MapGet("/api/admin/overview", async (HttpContext context, LifeLinkDb db) =>
{
    if (await RequireAdminAsync(context, db) is null) return Results.Forbid();
    return Results.Ok(await db.GetAdminOverviewAsync());
});

app.MapGet("/api/admin/users", async (HttpContext context, LifeLinkDb db) =>
{
    if (await RequireAdminAsync(context, db) is null) return Results.Forbid();

    var appUsers = await db.ListAllAppUsersAsync();
    var donorMap = await db.GetDonorMapAsync();

    var results = appUsers.Select(u =>
    {
        if (donorMap.TryGetValue(u.Id, out var donor))
            return donor with {
                Email = u.Email ?? donor.Email,
                Name  = u.Name  ?? donor.Name
            };
        return new AdminUserDto(u.Id, u.Email, u.Name,
            null, null, null, null, u.CreatedAt, HasDonorProfile: false);
    }).ToList();

    return Results.Ok(results);
});

app.MapPost("/api/admin/hospitals", async (HttpContext context, HospitalInput input, LifeLinkDb db) =>
{
    if (await RequireAdminAsync(context, db) is null) return Results.Forbid();
    var hospital = await db.CreateHospitalAsync(input);
    return Results.Created($"/api/hospitals/{hospital.Id}", hospital);
});

app.MapPut("/api/admin/hospitals/{hospitalId:guid}", async (Guid hospitalId, HttpContext context, HospitalInput input, LifeLinkDb db) =>
{
    if (await RequireAdminAsync(context, db) is null) return Results.Forbid();
    var hospital = await db.UpdateHospitalAsync(hospitalId, input);
    return hospital is null ? Results.NotFound() : Results.Ok(hospital);
});

app.MapDelete("/api/admin/hospitals/{hospitalId:guid}", async (Guid hospitalId, HttpContext context, LifeLinkDb db) =>
{
    if (await RequireAdminAsync(context, db) is null) return Results.Forbid();
    var deleted = await db.DeleteHospitalAsync(hospitalId);
    return deleted ? Results.NoContent() : Results.NotFound();
});

// Admin: settings
app.MapGet("/api/admin/settings", async (HttpContext context, LifeLinkDb db) =>
{
    if (await RequireAdminAsync(context, db) is null) return Results.Forbid();
    var groqKey = await db.GetSettingAsync("groq_api_key");
    return Results.Ok(new AdminSettingDto("groq_api_key", groqKey is null ? null : MaskKey(groqKey), groqKey is not null));
});

app.MapPut("/api/admin/settings/groq-api-key", async (HttpContext context, AdminSettingInput input, LifeLinkDb db) =>
{
    if (await RequireAdminAsync(context, db) is null) return Results.Forbid();
    if (string.IsNullOrWhiteSpace(input.Value)) return Results.BadRequest(new { error = "API key cannot be empty." });
    await db.UpsertSettingAsync("groq_api_key", input.Value.Trim());
    return Results.Ok(new { ok = true });
});

app.MapDelete("/api/admin/settings/groq-api-key", async (HttpContext context, LifeLinkDb db) =>
{
    if (await RequireAdminAsync(context, db) is null) return Results.Forbid();
    await db.DeleteSettingAsync("groq_api_key");
    await db.DeleteSettingAsync("groq_model"); // clear cached model too
    return Results.NoContent();
});

// List models available for the stored Groq API key
app.MapGet("/api/admin/groq-models", async (HttpContext context, LifeLinkDb db, HealthAssistantService assistant) =>
{
    if (await RequireAdminAsync(context, db) is null) return Results.Forbid();
    var key = await db.GetSettingAsync("groq_api_key");
    if (string.IsNullOrWhiteSpace(key)) return Results.BadRequest(new { error = "No Groq API key stored." });
    var models = await assistant.ListAvailableModelsAsync(key);
    var current = await db.GetSettingAsync("groq_model");
    return Results.Ok(new { models, current });
});

// Set active Groq model
app.MapPut("/api/admin/settings/groq-model", async (HttpContext context, AdminSettingInput input, LifeLinkDb db) =>
{
    if (await RequireAdminAsync(context, db) is null) return Results.Forbid();
    if (string.IsNullOrWhiteSpace(input.Value)) return Results.BadRequest(new { error = "Model name cannot be empty." });
    await db.UpsertSettingAsync("groq_model", input.Value.Trim());
    return Results.Ok(new { ok = true });
});

static string MaskKey(string key)
{
    if (key.Length <= 8) return "••••••••";
    return key[..4] + new string('•', key.Length - 8) + key[^4..];
}

app.MapGet("/api/requests/{requestId:guid}", async (Guid requestId, LifeLinkDb db) =>
{
    var bloodRequest = await db.GetRequestAsync(requestId);
    return bloodRequest is null
        ? Results.NotFound(new { error = "Blood request not found" })
        : Results.Ok(bloodRequest);
});

app.MapPost("/api/eligibility/check", (EligibilityInput input) =>
{
    var ageOk = input.Age is >= 18 and <= 65;
    var daysSinceDonation = input.LastDonationDate is null
        ? int.MaxValue
        : (DateTime.UtcNow.Date - input.LastDonationDate.Value.ToDateTime(TimeOnly.MinValue)).Days;
    var donationGapOk = daysSinceDonation >= 56;
    var eligible = ageOk && donationGapOk && input.HealthyToday;
    var reason = !ageOk
        ? "Donors must be between 18 and 65 for this screening."
        : !donationGapOk
            ? "Please wait at least 56 days between donations."
            : !input.HealthyToday
                ? "Please wait until you feel well and speak with qualified staff."
                : "Basic screening passed; blood-bank staff must confirm eligibility.";
    return Results.Ok(new EligibilityResult(eligible, reason,
        "Screening guidance only. Final eligibility is determined by qualified blood-bank or medical staff."));
});

app.MapGet("/api/donors/me", async (HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var donor = await db.GetDonorByUserAsync(userId);
    return donor is null ? Results.NotFound(new { error = "No donor profile found." }) : Results.Ok(donor);
});

app.MapGet("/api/notifications", async (HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    return userId is null ? Results.Unauthorized() : Results.Ok(await db.ListNotificationsAsync(userId));
});

app.MapPatch("/api/notifications/{notificationId:guid}/read", async (
    Guid notificationId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    return await db.MarkNotificationReadAsync(notificationId, userId)
        ? Results.NoContent()
        : Results.NotFound(new { error = "Notification not found." });
});

app.MapPatch("/api/donors/{donorId:guid}", async (Guid donorId, HttpContext context, DonorUpdateInput input, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (input.Phone is not null && input.Phone.Trim().Length < 10)
        return Results.BadRequest(new { error = "Please provide a valid phone number." });
    var donor = await db.UpdateDonorAsync(donorId, userId, input);
    return donor is null ? Results.NotFound(new { error = "Donor not found." }) : Results.Ok(donor);
});

app.MapPost("/api/donors", async (HttpContext context, DonorInput input, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (string.IsNullOrWhiteSpace(input.Name) || input.Name.Trim().Length < 2
        || string.IsNullOrWhiteSpace(input.Phone) || input.Phone.Trim().Length < 10
        || input.Age is < 16 or > 80)
    {
        return Results.BadRequest(new { error = "Please check name, phone, and age." });
    }
    if (await db.GetDonorByUserAsync(userId) is not null)
        return Results.Conflict(new { error = "A donor profile already exists for this account." });
    var donor = await db.CreateDonorAsync(userId, UserEmail(context), input);
    return Results.Created($"/api/donors/{donor.Id}", donor);
});

app.MapPost("/api/requests", async (HttpContext context, BloodRequestInput input, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var emergencyLevel = input.EmergencyLevel.Trim().ToUpperInvariant();
    var bloodGroup = input.BloodGroup.Trim().ToUpperInvariant();
    if (string.IsNullOrWhiteSpace(input.PatientName) || string.IsNullOrWhiteSpace(input.HospitalName)
        || string.IsNullOrWhiteSpace(input.City) || string.IsNullOrWhiteSpace(input.Area)
        || string.IsNullOrWhiteSpace(input.AttendantName) || string.IsNullOrWhiteSpace(input.AttendantPhone)
        || input.AttendantPhone.Trim().Length < 10 || input.Units is < 1 or > 20)
        return Results.BadRequest(new { error = "Please provide the patient, hospital, units, and attendant phone." });
    if (emergencyLevel is not ("NORMAL" or "URGENT" or "CRITICAL"))
        return Results.BadRequest(new { error = "Emergency level must be NORMAL, URGENT, or CRITICAL." });
    if (bloodGroup is not ("A+" or "A-" or "B+" or "B-" or "AB+" or "AB-" or "O+" or "O-"))
        return Results.BadRequest(new { error = "Please choose a valid blood group." });
    if (input.RequiredBy <= DateTimeOffset.UtcNow)
        return Results.BadRequest(new { error = "Required-by time must be in the future." });
    var normalizedInput = input with
    {
        PatientName = input.PatientName.Trim(),
        BloodGroup = bloodGroup,
        HospitalName = input.HospitalName.Trim(),
        City = input.City.Trim(),
        Area = input.Area.Trim(),
        EmergencyLevel = emergencyLevel,
        AttendantName = input.AttendantName.Trim(),
        AttendantPhone = input.AttendantPhone.Trim(),
        Notes = string.IsNullOrWhiteSpace(input.Notes) ? null : input.Notes.Trim(),
    };
    var bloodRequest = await db.CreateRequestAsync(userId, UserEmail(context), normalizedInput);
    return Results.Created($"/api/requests/{bloodRequest.Id}", bloodRequest);
});

app.MapGet("/api/alerts", async (HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    return userId is null ? Results.Unauthorized() : Results.Ok(await db.ListAlertsAsync(userId));
});

app.MapPost("/api/requests/{requestId:guid}/respond", async (
    Guid requestId, HttpContext context, ResponseInput input, LifeLinkDb db, EmailNotificationService email) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    try
    {
        var response = await db.RespondToRequestAsync(userId, requestId, input.Status);
        if (response is null) return Results.NotFound(new { error = "Alert or request not found." });
        if (response.Status == "ACCEPTED" && !string.IsNullOrWhiteSpace(response.RequesterEmail))
        {
            await email.SendAsync(
                response.RequesterEmail,
                "Your LifeLink blood request was accepted",
                $"{response.RequesterName}, your blood request {response.RequestCode} was accepted by a compatible donor. A private LifeLink chat room is ready so you can coordinate with the hospital safely.");
        }
        return Results.Ok(response);
    }
    catch (ArgumentException exception) { return Results.BadRequest(new { error = exception.Message }); }
});

app.MapPost("/api/requests/{requestId:guid}/complete", async (Guid requestId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var donation = await db.CompleteDonationAsync(requestId, userId);
    return donation is null ? Results.NotFound(new { error = "Accepted request not found." }) : Results.Ok(donation);
});

app.MapGet("/api/match-rooms", async (HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    return userId is null ? Results.Unauthorized() : Results.Ok(await db.ListMatchRoomsAsync(userId));
});

app.MapGet("/api/match-rooms/{roomId:guid}", async (Guid roomId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var room = await db.GetMatchRoomAsync(roomId, userId);
    return room is null ? Results.NotFound(new { error = "Match room not found." }) : Results.Ok(room);
});

app.MapGet("/api/match-rooms/{roomId:guid}/messages", async (Guid roomId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (await db.GetMatchRoomAsync(roomId, userId) is null)
        return Results.NotFound(new { error = "Match room not found." });
    return Results.Ok(await db.ListMatchMessagesAsync(roomId, userId));
});

app.MapPost("/api/match-rooms/{roomId:guid}/messages", async (
    Guid roomId, HttpContext context, MatchMessageInput input, LifeLinkDb db, EmailNotificationService email) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (string.IsNullOrWhiteSpace(input.Body) || input.Body.Trim().Length > 4000)
        return Results.BadRequest(new { error = "Message must contain 1–4000 characters." });
    var delivery = await db.AddMessageAsync(roomId, userId, input.Body);
    if (delivery is null) return Results.NotFound(new { error = "Match room not found." });
    if (!string.IsNullOrWhiteSpace(delivery.RecipientEmail))
    {
        await email.SendAsync(delivery.RecipientEmail, delivery.NotificationTitle, delivery.NotificationMessage);
    }
    return Results.Created($"/api/match-rooms/{roomId}/messages", delivery.Message);
});

app.MapGet("/api/match-rooms/{roomId:guid}/events", async (Guid roomId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (await db.GetMatchRoomAsync(roomId, userId) is null)
        return Results.NotFound(new { error = "Match room not found." });

    context.Response.ContentType = "text/event-stream";
    context.Response.Headers.CacheControl = "no-cache";
    context.Response.Headers["X-Accel-Buffering"] = "no";
    var jsonOptions = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
    string? previousSignature = null;
    while (!context.RequestAborted.IsCancellationRequested)
    {
        var room = await db.GetMatchRoomAsync(roomId, userId);
        if (room is null) break;
        var signature = $"{room.LastMessageAt:O}|{room.Messages.Count}|{room.Contacts.Count}|{room.Locations.Count}";
        if (signature != previousSignature)
        {
            await context.Response.WriteAsync($"event: sync\ndata: {JsonSerializer.Serialize(room, jsonOptions)}\n\n");
            previousSignature = signature;
        }
        else
        {
            await context.Response.WriteAsync(": keepalive\n\n");
        }
        await context.Response.Body.FlushAsync(context.RequestAborted);
        try { await Task.Delay(TimeSpan.FromSeconds(3), context.RequestAborted); }
        catch (OperationCanceledException) { break; }
    }
    return Results.StatusCode(StatusCodes.Status200OK);
});

app.MapPost("/api/match-rooms/{roomId:guid}/contacts", async (Guid roomId, HttpContext context, MatchContactInput input, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    try
    {
        var contact = await db.ShareContactAsync(roomId, userId, input.Type);
        return contact is null ? Results.NotFound(new { error = "Match room not found." }) : Results.Created($"/api/match-rooms/{roomId}/contacts/{contact.Id}", contact);
    }
    catch (ArgumentException exception) { return Results.BadRequest(new { error = exception.Message }); }
});

app.MapDelete("/api/match-rooms/{roomId:guid}/contacts/{shareId:guid}", async (Guid roomId, Guid shareId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (await db.RevokeContactAsync(roomId, shareId, userId) is false)
        return Results.NotFound(new { error = "Contact share not found." });
    return Results.NoContent();
});

app.MapPost("/api/match-rooms/{roomId:guid}/location", async (Guid roomId, HttpContext context, MatchLocationInput input, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (input.Latitude is < -90 or > 90 || input.Longitude is < -180 or > 180
        || input.Accuracy is < 0 || input.ExpiresInMinutes is < 1 or > 30)
        return Results.BadRequest(new { error = "Location or expiry is outside the allowed range." });
    var location = await db.ShareLocationAsync(roomId, userId, input);
    return location is null ? Results.NotFound(new { error = "Match room not found." }) : Results.Ok(location);
});

app.MapDelete("/api/match-rooms/{roomId:guid}/location", async (Guid roomId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (await db.StopLocationAsync(roomId, userId) is false)
        return Results.NotFound(new { error = "Match room not found." });
    return Results.NoContent();
});

app.MapGet("/api/openai/health-assistant", () => Results.StatusCode(StatusCodes.Status405MethodNotAllowed));
app.MapPost("/api/openai/health-assistant", async (HttpContext context, HealthAssistantInput input, HealthAssistantService assistant) =>
{
    if (RequireUserId(context) is null) return Results.Unauthorized();
    var allowedAttachmentTypes = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        { "image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf" };
    if (input.Messages.Count is < 1 or > 12 || input.Messages.Any(message =>
            (string.IsNullOrWhiteSpace(message.Content) && message.Image is null)
            || (message.Content?.Length ?? 0) > 4000
            || message.Role is not ("user" or "assistant")
            || (message.Image is not null && (
                string.IsNullOrWhiteSpace(message.Image.MimeType)
                || !allowedAttachmentTypes.Contains(message.Image.MimeType)
                || string.IsNullOrWhiteSpace(message.Image.Data)
                || message.Image.Data.Length > 8_000_000))))
        return Results.BadRequest(new { error = "Invalid conversation or unsupported attachment (JPG, PNG, WebP, GIF, or PDF up to 6 MB)." });
    try
    {
        return Results.Ok(await assistant.AskAsync(input));
    }
    catch (InvalidOperationException)
    {
        return Results.Json(new { error = "The health assistant is temporarily unavailable." }, statusCode: 503);
    }
});

// ── Ticket-based donor messaging ────────────────────────────────────────────

// Sync authenticated user's email into their donor profile so notifications reach them
app.MapPost("/api/user/sync-email", async (HttpContext context, SyncEmailInput input, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var email = input.Email?.Trim();
    if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
        email = UserEmail(context);
    if (string.IsNullOrWhiteSpace(email)) return Results.NoContent();
    await db.SyncDonorEmailAsync(userId, email);
    return Results.NoContent();
});

app.MapPost("/api/tickets", async (HttpContext context, CreateTicketInput input, LifeLinkDb db, EmailNotificationService email) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (string.IsNullOrWhiteSpace(input.DonorId) || !Guid.TryParse(input.DonorId, out var donorId))
        return Results.BadRequest(new { error = "Invalid donor ID." });
    if (string.IsNullOrWhiteSpace(input.Subject) || input.Subject.Trim().Length is < 3 or > 200)
        return Results.BadRequest(new { error = "Subject must be 3–200 characters." });
    if (string.IsNullOrWhiteSpace(input.Message) || input.Message.Trim().Length is < 5 or > 4000)
        return Results.BadRequest(new { error = "Message must be 5–4000 characters." });

    var userName = input.SenderName?.Trim().Length > 0 ? input.SenderName.Trim() : UserDisplayName(context);
    var userEmail = UserEmail(context);

    var ticket = await db.CreateTicketAsync(userId, userName, userEmail, donorId,
        input.Subject.Trim(), input.Message.Trim());
    if (ticket is null) return Results.NotFound(new { error = "Donor not found." });

    if (!string.IsNullOrWhiteSpace(ticket.DonorEmail))
    {
        var ticketUrl = $"{GetAppUrl(context)}/tickets/{ticket.Id}";
        await email.SendTicketEmailAsync(ticket.DonorEmail, ticket.TicketCode, ticket.Subject,
            userName, input.Message.Trim(), ticketUrl, isNew: true);
    }
    return Results.Created($"/api/tickets/{ticket.Id}", ticket);
});

app.MapGet("/api/tickets", async (HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    return userId is null ? Results.Unauthorized() : Results.Ok(await db.ListTicketsAsync(userId));
});

app.MapGet("/api/tickets/{ticketId:guid}", async (Guid ticketId, HttpContext context, LifeLinkDb db) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    var ticket = await db.GetTicketAsync(ticketId, userId);
    return ticket is null ? Results.NotFound(new { error = "Ticket not found." }) : Results.Ok(ticket);
});

app.MapPost("/api/tickets/{ticketId:guid}/messages", async (
    Guid ticketId, HttpContext context, AddTicketMessageInput input, LifeLinkDb db, EmailNotificationService email) =>
{
    var userId = RequireUserId(context);
    if (userId is null) return Results.Unauthorized();
    if (string.IsNullOrWhiteSpace(input.Body) || input.Body.Trim().Length is < 1 or > 4000)
        return Results.BadRequest(new { error = "Message must be 1–4000 characters." });

    var senderName = input.SenderName?.Trim().Length > 0 ? input.SenderName.Trim() : UserDisplayName(context);
    var delivery = await db.AddTicketMessageAsync(ticketId, userId, senderName, input.Body.Trim());
    if (delivery is null) return Results.NotFound(new { error = "Ticket not found." });

    if (!string.IsNullOrWhiteSpace(delivery.RecipientEmail))
    {
        var ticketUrl = $"{GetAppUrl(context)}/tickets/{ticketId}";
        await email.SendTicketEmailAsync(delivery.RecipientEmail, delivery.TicketCode, delivery.Subject,
            senderName, input.Body.Trim(), ticketUrl, isNew: false);
    }
    return Results.Created($"/api/tickets/{ticketId}/messages", delivery.Message);
});

// Serve Angular frontend static files when the dist folder exists (production)
var possibleDistPaths = new[]
{
    Path.GetFullPath("artifacts/lifelink-blood/dist/public"),
    Path.GetFullPath("../../lifelink-blood/dist/public"),
    Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "../../../../artifacts/lifelink-blood/dist/public")),
    Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "../../../../../artifacts/lifelink-blood/dist/public")),
};
var distDir = possibleDistPaths.FirstOrDefault(Directory.Exists);
if (distDir is not null)
{
    var fp = new PhysicalFileProvider(distDir);
    app.UseDefaultFiles(new DefaultFilesOptions { FileProvider = fp });
    app.UseStaticFiles(new StaticFileOptions { FileProvider = fp });
    app.MapFallbackToFile("index.html", new StaticFileOptions { FileProvider = fp });
}

app.Run();

static bool? ParseBoolean(string? value)
    => bool.TryParse(value, out var parsed) ? parsed : null;

static string? RequireUserId(HttpContext context)
    => context.User.Identity?.IsAuthenticated == true
        ? context.User.FindFirst("sub")?.Value
        : null;

// Returns the userId only when the caller is the designated admin.
// Checks the JWT email claim first; falls back to the donors table so it
// works even when the session token doesn't carry an email claim.
async Task<string?> RequireAdminAsync(HttpContext context, LifeLinkDb db)
{
    var userId = RequireUserId(context);
    if (userId is null) return null;
    // Fast path: email claim present in JWT
    var jwtEmail = UserEmail(context);
    if (jwtEmail is not null)
        return AdminEmails.Contains(jwtEmail) ? userId : null;
    // Fallback: look up stored email from donors table
    var storedEmail = await db.GetDonorEmailAsync(userId);
    return storedEmail is not null && AdminEmails.Contains(storedEmail) ? userId : null;
}

static string? UserEmail(HttpContext context)
    => context.User.FindFirst("email")?.Value
        ?? context.User.FindFirst("email_address")?.Value;

static string UserDisplayName(HttpContext context, string fallback = "LifeLink User")
    => context.User.FindFirst("name")?.Value
       ?? context.User.FindFirst("given_name")?.Value
       ?? fallback;

static string GetAppUrl(HttpContext context)
{
    // APP_BASE_URL must be set in Replit Secrets to the production domain (e.g. https://lifelink.example.com).
    // This takes priority so emails always link to the live site, not the dev tunnel.
    var explicitBase = Environment.GetEnvironmentVariable("APP_BASE_URL");
    if (!string.IsNullOrWhiteSpace(explicitBase)) return explicitBase.TrimEnd('/');
    return $"{context.Request.Scheme}://{context.Request.Host}";
}

