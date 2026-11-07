using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using PersonalHub.Tests.Auth;

namespace PersonalHub.Tests.Islam;

public sealed class IslamApiTests : IDisposable
{
    private readonly AuthApiFactory factory = new();
    private readonly HttpClient client;

    public IslamApiTests() => client = factory.CreateClient();

    public void Dispose()
    {
        client.Dispose();
        factory.Dispose();
    }

    [Fact]
    public async Task IslamEndpointsRequireAuthentication()
    {
        using var summary = await client.GetAsync("/api/v1/islam/summary");
        using var prayerTracking = await client.GetAsync(
            "/api/v1/islam/prayer-tracking?from=2026-10-01&to=2026-10-31");
        using var quranProgress = await client.GetAsync("/api/v1/islam/quran-reading/progress");

        Assert.Equal(HttpStatusCode.Unauthorized, summary.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, prayerTracking.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, quranProgress.StatusCode);
    }

    [Fact]
    public async Task SummaryAndQuranReadingStartReturnDataEnvelope()
    {
        var token = await RegisterAsync("islam-ozet@example.com");

        using var summary = await SendAsync(token, HttpMethod.Get, "/api/v1/islam/summary");
        using var start = await SendAsync(
            token,
            HttpMethod.Get,
            "/api/v1/islam/quran-reading/start?date=2026-10-01");

        Assert.Equal(HttpStatusCode.OK, summary.StatusCode);
        Assert.True((await JsonAsync(summary)).TryGetProperty("data", out _));

        Assert.Equal(HttpStatusCode.OK, start.StatusCode);
        Assert.True((await JsonAsync(start)).TryGetProperty("data", out _));
    }

    [Fact]
    public async Task InvalidDateRangesReturnValidationProblem()
    {
        var token = await RegisterAsync("islam-tarih@example.com");

        using var invalidPrayerRange = await SendAsync(
            token,
            HttpMethod.Get,
            "/api/v1/islam/prayer-tracking?from=2026-10-31&to=2026-10-01");
        using var invalidQuranRange = await SendAsync(
            token,
            HttpMethod.Get,
            "/api/v1/islam/quran-reading?from=2026-10-31&to=2026-10-01");

        Assert.Equal(HttpStatusCode.BadRequest, invalidPrayerRange.StatusCode);
        Assert.True((await JsonAsync(invalidPrayerRange)).TryGetProperty("errors", out _));

        Assert.Equal(HttpStatusCode.BadRequest, invalidQuranRange.StatusCode);
        Assert.True((await JsonAsync(invalidQuranRange)).TryGetProperty("errors", out _));
    }

    [Fact]
    public async Task InvalidSessionRequestReturnsValidationProblem()
    {
        var token = await RegisterAsync("islam-oturum@example.com");

        using var response = await SendAsync(
            token,
            HttpMethod.Post,
            "/api/v1/islam/sessions",
            new
            {
                topicId = Guid.Empty,
                topicTitle = "",
                durationMinutes = 0,
                notes = new string('x', 2001),
                referenceSource = new string('x', 501)
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await JsonAsync(response);
        Assert.True(problem.TryGetProperty("errors", out _));
    }

    [Fact]
    public async Task TopicManagementRequiresAdministratorRole()
    {
        var token = await RegisterAsync("islam-kullanici@example.com");

        using var create = await SendAsync(
            token,
            HttpMethod.Post,
            $"/api/v1/islam/categories/{Guid.NewGuid()}/topics",
            new { title = "Test", description = "Test topic", order = 1 });

        Assert.Equal(HttpStatusCode.Forbidden, create.StatusCode);
    }

    private async Task<string> RegisterAsync(string email)
    {
        using var response = await client.PostAsJsonAsync(
            "/api/v1/auth/register",
            new { email, password = "Guclu-Sifre-2026" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await JsonAsync(response)).GetProperty("accessToken").GetString()!;
    }

    private async Task<HttpResponseMessage> SendAsync(
        string token,
        HttpMethod method,
        string path,
        object? body = null)
    {
        using var request = new HttpRequestMessage(method, path);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        if (body is not null)
        {
            request.Content = JsonContent.Create(body);
        }

        return await client.SendAsync(request);
    }

    private static async Task<JsonElement> JsonAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>()).Clone();
}
