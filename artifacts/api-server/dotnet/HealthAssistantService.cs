using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace LifeLink.Api;

public sealed class HealthAssistantService(HttpClient httpClient, ILogger<HealthAssistantService> logger, LifeLinkDb db)
{
    private const string GroqBaseUrl = "https://api.groq.com/openai/v1";
    private const string DirectGeminiBaseUrl = "https://generativelanguage.googleapis.com/v1beta";
    private const string DefaultGeminiModel = "gemini-4-hydrogen";

    private const string SystemPrompt = """
        You are LifeLink's cautious health guidance assistant for people in Pakistan.
        Give general educational guidance only, never a diagnosis or treatment plan.
        Use the user's language when possible, including Urdu, Punjabi, Pashto, Sindhi, Balochi, English, or Chinese.
        Never prescribe medication, doses, or claim certainty. Ask at most one short clarifying question when useful.
        Always tell the user to consult a qualified doctor, especially if symptoms persist, recur, or worsen.
        For trouble breathing, chest pain, fainting/confusion, severe or worsening pain, heavy bleeding,
        blood or black stool/vomit, repeated vomiting with inability to keep fluids down, severe allergic reaction,
        or rapidly deteriorating fever, tell the user to seek emergency care now.
        Do not ask for names, phone numbers, addresses, CNIC numbers, or identifying information.
        If the user shares an image or PDF medical report (such as a lab report, CBC/blood test, discharge summary, prescription, or visible symptom), summarize the key sections and any notable or out-of-range values clearly in simple language without making a medical diagnosis, and advise reviewing it with a qualified doctor.
        Keep responses practical and concise.
        """;

    public async Task<HealthAssistantResult> AskAsync(HealthAssistantInput input)
    {
        var geminiProxyBase = Environment.GetEnvironmentVariable("AI_INTEGRATIONS_GEMINI_BASE_URL");
        var geminiProxyKey  = Environment.GetEnvironmentVariable("AI_INTEGRATIONS_GEMINI_API_KEY");
        if (!string.IsNullOrWhiteSpace(geminiProxyBase) && !string.IsNullOrWhiteSpace(geminiProxyKey))
        {
            var geminiModel = (await db.GetSettingAsync("gemini_model"))?.Trim();
            if (string.IsNullOrEmpty(geminiModel)) geminiModel = DefaultGeminiModel;
            logger.LogInformation("Health assistant using Replit Gemini AI Integration ({Model})", geminiModel);
            return await AskGeminiAsync(geminiProxyBase, geminiProxyKey, geminiModel, input);
        }

        var directGeminiKey = Environment.GetEnvironmentVariable("GEMINI_API_KEY");
        if (!string.IsNullOrWhiteSpace(directGeminiKey))
        {
            var geminiModel = (await db.GetSettingAsync("gemini_model"))?.Trim();
            if (string.IsNullOrEmpty(geminiModel)) geminiModel = DefaultGeminiModel;
            logger.LogInformation("Health assistant using direct Gemini API ({Model})", geminiModel);
            return await AskGeminiAsync(DirectGeminiBaseUrl, directGeminiKey, geminiModel, input);
        }

        var groqKey = await db.GetSettingAsync("groq_api_key");
        string baseUrl, apiKey, model;

        if (!string.IsNullOrWhiteSpace(groqKey))
        {
            baseUrl = GroqBaseUrl;
            apiKey  = groqKey;

            // Use admin-selected model; if none chosen yet, auto-discover and cache
            var stored = (await db.GetSettingAsync("groq_model"))?.Trim();
            if (!string.IsNullOrEmpty(stored))
            {
                model = stored;
            }
            else
            {
                model = await AutoDiscoverAndCacheModelAsync(groqKey);
                logger.LogInformation("Auto-discovered Groq model: {Model}", model);
            }

            logger.LogInformation("Health assistant using Groq ({Model})", model);
        }
        else
        {
            baseUrl = Environment.GetEnvironmentVariable("AI_INTEGRATIONS_OPENAI_BASE_URL") ?? "";
            apiKey  = Environment.GetEnvironmentVariable("AI_INTEGRATIONS_OPENAI_API_KEY") ?? "";
            model   = "gpt-5.6-terra";
            if (string.IsNullOrWhiteSpace(baseUrl) || string.IsNullOrWhiteSpace(apiKey))
                throw new InvalidOperationException("No AI provider configured.");
            logger.LogInformation("Health assistant using managed OpenAI proxy");
        }

        using var request = new HttpRequestMessage(
            HttpMethod.Post, $"{baseUrl.TrimEnd('/')}/chat/completions");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        request.Content = JsonContent.Create(new
        {
            model,
            max_tokens = 1024,
            messages = new object[]
            {
                new { role = "system", content = SystemPrompt },
            }.Concat(input.Messages.Select(m => new { role = m.Role, content = m.Content })),
        });

        using var response = await httpClient.SendAsync(request);
        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync();
            logger.LogWarning("Health assistant returned HTTP {StatusCode}: {Body}", (int)response.StatusCode, body);
            throw new InvalidOperationException($"Health assistant request failed ({(int)response.StatusCode}): {body}");
        }

        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var message = document.RootElement
            .GetProperty("choices")[0]
            .GetProperty("message")
            .GetProperty("content")
            .GetString()?.Trim();
        if (string.IsNullOrWhiteSpace(message))
            throw new InvalidOperationException("Health assistant returned an empty response.");

        return BuildResult(message);
    }

    private async Task<HealthAssistantResult> AskGeminiAsync(
        string baseUrl, string apiKey, string model, HealthAssistantInput input)
    {
        var contents = input.Messages
            .Where(m => !string.IsNullOrWhiteSpace(m.Content) || m.Image is not null)
            .Select(m =>
            {
                var parts = new List<object>();
                if (m.Image is not null)
                {
                    parts.Add(new
                    {
                        inlineData = new
                        {
                            mimeType = m.Image.MimeType,
                            data = m.Image.Data,
                        },
                    });
                }
                var isPdf = string.Equals(m.Image?.MimeType, "application/pdf", StringComparison.OrdinalIgnoreCase);
                var text = !string.IsNullOrWhiteSpace(m.Content)
                    ? m.Content
                    : (isPdf
                        ? "Please summarize this medical report clearly in simple language, highlight any notable or out-of-range values, and explain safe next steps."
                        : "Please review this image and share cautious general health guidance.");
                parts.Add(new { text });
                return new
                {
                    role = string.Equals(m.Role, "assistant", StringComparison.OrdinalIgnoreCase)
                        || string.Equals(m.Role, "model", StringComparison.OrdinalIgnoreCase)
                        ? "model"
                        : "user",
                    parts = parts.ToArray(),
                };
            })
            .ToArray();

        using var request = new HttpRequestMessage(
            HttpMethod.Post, $"{baseUrl.TrimEnd('/')}/models/{Uri.EscapeDataString(model)}:generateContent");
        request.Headers.Add("x-goog-api-key", apiKey);
        request.Content = JsonContent.Create(new
        {
            systemInstruction = new { parts = new[] { new { text = SystemPrompt } } },
            contents,
            generationConfig = new { maxOutputTokens = 8192 },
        });

        using var response = await httpClient.SendAsync(request);
        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync();
            logger.LogWarning("Gemini health assistant returned HTTP {StatusCode}: {Body}", (int)response.StatusCode, body);
            throw new InvalidOperationException($"Gemini health assistant request failed ({(int)response.StatusCode}): {body}");
        }

        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        string? message = null;
        if (document.RootElement.TryGetProperty("candidates", out var candidates)
            && candidates.GetArrayLength() > 0
            && candidates[0].TryGetProperty("content", out var content)
            && content.TryGetProperty("parts", out var parts))
        {
            var pieces = new List<string>();
            foreach (var part in parts.EnumerateArray())
            {
                if (part.TryGetProperty("text", out var textProp) && textProp.GetString() is { } t)
                    pieces.Add(t);
            }
            message = string.Concat(pieces).Trim();
        }

        if (string.IsNullOrWhiteSpace(message))
            throw new InvalidOperationException("Gemini health assistant returned an empty response.");

        return BuildResult(message);
    }

    private static HealthAssistantResult BuildResult(string message)
    {
        var urgent = message.Contains("emergency", StringComparison.OrdinalIgnoreCase)
            || message.Contains("urgent", StringComparison.OrdinalIgnoreCase)
            || message.Contains("فوراً", StringComparison.OrdinalIgnoreCase)
            || message.Contains("فوری", StringComparison.OrdinalIgnoreCase);
        return new HealthAssistantResult(
            message,
            urgent,
            "This is general information, not a diagnosis. Please consult a qualified doctor, especially if symptoms persist or worsen.");
    }

    /// <summary>
    /// Queries Groq's /v1/models endpoint, picks the first chat-capable model,
    /// saves it in admin_settings so subsequent calls don't pay the discovery cost.
    /// </summary>
    public async Task<IReadOnlyList<string>> ListAvailableModelsAsync(string apiKey)
    {
        using var req = new HttpRequestMessage(HttpMethod.Get, $"{GroqBaseUrl}/models");
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        using var resp = await httpClient.SendAsync(req);
        if (!resp.IsSuccessStatusCode)
        {
            var err = await resp.Content.ReadAsStringAsync();
            logger.LogWarning("Groq /models returned {Status}: {Body}", (int)resp.StatusCode, err);
            return [];
        }
        using var doc = JsonDocument.Parse(await resp.Content.ReadAsStringAsync());
        // Groq returns { "data": [ { "id": "...", "object": "model", ... } ] }
        var models = doc.RootElement
            .GetProperty("data")
            .EnumerateArray()
            .Select(e => e.GetProperty("id").GetString() ?? "")
            .Where(id => !string.IsNullOrEmpty(id))
            .OrderBy(id => id)
            .ToList();
        return models;
    }

    private async Task<string> AutoDiscoverAndCacheModelAsync(string apiKey)
    {
        var models = await ListAvailableModelsAsync(apiKey);
        if (models.Count == 0)
            throw new InvalidOperationException(
                "Groq API key is set but no models are available. " +
                "Go to Admin → Settings and pick a model from the list.");

        // Exclude non-chat models (guard/classifier, embedding, vision, audio)
        var skipKeywords = new[] { "guard", "embed", "whisper", "tts", "vision", "rerank", "bge", "e5" };
        var chatModels = models
            .Where(id => !skipKeywords.Any(k => id.Contains(k, StringComparison.OrdinalIgnoreCase)))
            .ToList();

        if (chatModels.Count == 0) chatModels = models.ToList(); // fallback: try everything

        // Prefer well-known chat model families
        var preferredFamilies = new[] { "llama", "qwen", "gemma", "mistral", "mixtral", "deepseek", "compound" };
        var picked = chatModels
            .OrderBy(id =>
            {
                var rank = Array.FindIndex(preferredFamilies, p => id.Contains(p, StringComparison.OrdinalIgnoreCase));
                return rank < 0 ? 99 : rank;
            })
            .First();

        await db.UpsertSettingAsync("groq_model", picked);
        logger.LogInformation("Cached auto-discovered Groq model: {Model}", picked);
        return picked;
    }
}
