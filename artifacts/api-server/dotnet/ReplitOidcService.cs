using System.Collections.Concurrent;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.IdentityModel.Tokens;

namespace LifeLink.Api;

public sealed record OidcDiscoveryDocument(
    string Issuer,
    string AuthorizationEndpoint,
    string TokenEndpoint,
    string JwksUri,
    string? EndSessionEndpoint,
    string? UserinfoEndpoint);

public sealed record ReplitOidcUser(
    string Sub,
    string? Email,
    string? FirstName,
    string? LastName,
    string? FullName,
    string? Picture);

public sealed class ReplitOidcService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ConcurrentDictionary<string, (OidcDiscoveryDocument Doc, DateTimeOffset ExpiresAt)> _discoveryCache = new();
    private readonly ConcurrentDictionary<string, (JsonWebKeySet Jwks, DateTimeOffset ExpiresAt)> _jwksCache = new();

    public ReplitOidcService(IHttpClientFactory httpClientFactory)
    {
        _httpClientFactory = httpClientFactory;
    }

    public string GetIssuerUrl()
        => (Environment.GetEnvironmentVariable("ISSUER_URL") ?? "https://replit.com/oidc").TrimEnd('/');

    public string? GetClientId()
        => Environment.GetEnvironmentVariable("REPL_ID");

    public async Task<OidcDiscoveryDocument> GetDiscoveryAsync(CancellationToken ct = default)
    {
        var issuerUrl = GetIssuerUrl();
        if (_discoveryCache.TryGetValue(issuerUrl, out var cached) && cached.ExpiresAt > DateTimeOffset.UtcNow)
            return cached.Doc;

        var client = _httpClientFactory.CreateClient();
        var response = await client.GetAsync($"{issuerUrl}/.well-known/openid-configuration", ct);
        response.EnsureSuccessStatusCode();
        using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync(ct));
        var root = doc.RootElement;

        var discovery = new OidcDiscoveryDocument(
            Issuer: root.GetProperty("issuer").GetString() ?? issuerUrl,
            AuthorizationEndpoint: root.GetProperty("authorization_endpoint").GetString()!,
            TokenEndpoint: root.GetProperty("token_endpoint").GetString()!,
            JwksUri: root.GetProperty("jwks_uri").GetString()!,
            EndSessionEndpoint: root.TryGetProperty("end_session_endpoint", out var endSession) ? endSession.GetString() : null,
            UserinfoEndpoint: root.TryGetProperty("userinfo_endpoint", out var userinfo) ? userinfo.GetString() : null);

        _discoveryCache[issuerUrl] = (discovery, DateTimeOffset.UtcNow.AddMinutes(10));
        return discovery;
    }

    public async Task<JsonWebKeySet> GetJwksAsync(string jwksUri, bool forceRefresh = false, CancellationToken ct = default)
    {
        if (!forceRefresh && _jwksCache.TryGetValue(jwksUri, out var cached) && cached.ExpiresAt > DateTimeOffset.UtcNow)
            return cached.Jwks;

        var client = _httpClientFactory.CreateClient();
        var json = await client.GetStringAsync(jwksUri, ct);
        var jwks = new JsonWebKeySet(json);
        _jwksCache[jwksUri] = (jwks, DateTimeOffset.UtcNow.AddMinutes(10));
        return jwks;
    }

    public async Task<ReplitOidcUser> ValidateIdTokenAsync(
        string idToken,
        string? expectedNonce,
        OidcDiscoveryDocument discovery,
        string clientId,
        CancellationToken ct = default)
    {
        var handler = new JwtSecurityTokenHandler { MapInboundClaims = false };
        ClaimsPrincipal principal;
        try
        {
            principal = await ValidateWithJwksAsync(handler, idToken, discovery, clientId, forceRefresh: false, ct);
        }
        catch (SecurityTokenException)
        {
            // Retry once with refreshed JWKS in case signing keys rotated
            principal = await ValidateWithJwksAsync(handler, idToken, discovery, clientId, forceRefresh: true, ct);
        }

        if (!string.IsNullOrWhiteSpace(expectedNonce))
        {
            var tokenNonce = principal.FindFirst("nonce")?.Value;
            if (string.IsNullOrWhiteSpace(tokenNonce)
                || !CryptographicOperations.FixedTimeEquals(
                    Encoding.UTF8.GetBytes(tokenNonce),
                    Encoding.UTF8.GetBytes(expectedNonce)))
            {
                throw new SecurityTokenValidationException("OIDC nonce mismatch.");
            }
        }

        var sub = principal.FindFirst("sub")?.Value;
        if (string.IsNullOrWhiteSpace(sub))
            throw new SecurityTokenValidationException("ID token is missing sub claim.");

        var email = principal.FindFirst("email")?.Value;
        var firstName = principal.FindFirst("first_name")?.Value ?? principal.FindFirst("given_name")?.Value;
        var lastName = principal.FindFirst("last_name")?.Value ?? principal.FindFirst("family_name")?.Value;
        var username = principal.FindFirst("username")?.Value ?? principal.FindFirst("preferred_username")?.Value;
        var fullName = principal.FindFirst("name")?.Value;
        if (string.IsNullOrWhiteSpace(fullName))
        {
            var combined = $"{firstName} {lastName}".Trim();
            fullName = !string.IsNullOrWhiteSpace(combined)
                ? combined
                : (!string.IsNullOrWhiteSpace(username) ? username : email);
        }
        var picture = principal.FindFirst("profile_image_url")?.Value ?? principal.FindFirst("picture")?.Value;

        return new ReplitOidcUser(sub, email, firstName, lastName, fullName, picture);
    }

    private async Task<ClaimsPrincipal> ValidateWithJwksAsync(
        JwtSecurityTokenHandler handler,
        string idToken,
        OidcDiscoveryDocument discovery,
        string clientId,
        bool forceRefresh,
        CancellationToken ct)
    {
        var jwks = await GetJwksAsync(discovery.JwksUri, forceRefresh, ct);
        var parameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKeys = jwks.GetSigningKeys(),
            ValidateIssuer = true,
            ValidIssuers = new[] { discovery.Issuer, discovery.Issuer.TrimEnd('/'), GetIssuerUrl() },
            ValidateAudience = true,
            ValidAudience = clientId,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(2),
        };
        return handler.ValidateToken(idToken, parameters, out _);
    }

    public static string RandomBase64Url(int byteLength = 32)
        => Base64UrlEncode(RandomNumberGenerator.GetBytes(byteLength));

    public static (string Verifier, string Challenge) CreatePkcePair()
    {
        var verifier = RandomBase64Url(32);
        var hash = SHA256.HashData(Encoding.ASCII.GetBytes(verifier));
        var challenge = Base64UrlEncode(hash);
        return (verifier, challenge);
    }

    public static string Base64UrlEncode(byte[] bytes)
        => Convert.ToBase64String(bytes)
            .TrimEnd('=')
            .Replace('+', '-')
            .Replace('/', '_');

    public static string GetSafeReturnTo(string? value, string fallback = "/dashboard")
    {
        if (string.IsNullOrWhiteSpace(value) || !value.StartsWith('/') || value.StartsWith("//"))
            return fallback;
        return value;
    }

    public static string GetOrigin(HttpContext context)
    {
        var proto = context.Request.Headers["X-Forwarded-Proto"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(proto))
            proto = context.Request.IsHttps ? "https" : context.Request.Scheme;
        var host = context.Request.Headers["X-Forwarded-Host"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(host))
            host = context.Request.Host.Value;
        return $"{proto}://{host}";
    }
}
