using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using PersonalHub.Tests.Auth;

namespace PersonalHub.Tests.Users;

public sealed class UsersApiTests : IDisposable
{
    private const string Password = "Guclu-Sifre-2026";
    private readonly AuthApiFactory factory = new();
    private readonly HttpClient client;

    public UsersApiTests() => client = factory.CreateClient();

    public void Dispose()
    {
        client.Dispose();
        factory.Dispose();
    }

    [Fact]
    public async Task UserEndpointsRequireAuthentication()
    {
        using var modules = await client.GetAsync("/api/v1/user-modules");
        using var preferences = await client.GetAsync("/api/v1/user-preferences");
        using var examPreferences = await client.GetAsync("/api/v1/user-preferences/exam-preparation");

        Assert.Equal(HttpStatusCode.Unauthorized, modules.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, preferences.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, examPreferences.StatusCode);
    }

    [Fact]
    public async Task ModulePreferencesCanBeReadAndUpdated()
    {
        var token = await RegisterAsync("users-modules@example.com");

        using var initial = await SendAsync(token, HttpMethod.Get, "/api/v1/user-modules");
        Assert.Equal(HttpStatusCode.OK, initial.StatusCode);

        var initialData = (await JsonAsync(initial)).GetProperty("data");
        Assert.True(initialData.TryGetProperty("catalog", out _));
        Assert.True(initialData.TryGetProperty("preferences", out _));

        using var update = await SendAsync(
            token,
            HttpMethod.Put,
            "/api/v1/user-modules",
            new { enabledModuleKeys = new[] { "library", "language" } });

        Assert.Equal(HttpStatusCode.OK, update.StatusCode);
        var preferences = (await JsonAsync(update)).GetProperty("data");
        Assert.Contains(
            preferences.EnumerateArray(),
            preference => preference.GetProperty("key").GetString() == "library"
                && preference.GetProperty("enabled").GetBoolean());
        Assert.Contains(
            preferences.EnumerateArray(),
            preference => preference.GetProperty("key").GetString() == "language"
                && preference.GetProperty("enabled").GetBoolean());
    }

    [Fact]
    public async Task TimeZoneCanBeUpdatedAndReadBack()
    {
        var token = await RegisterAsync("users-timezone@example.com");

        using var update = await SendAsync(
            token,
            HttpMethod.Put,
            "/api/v1/user-preferences/time-zone",
            new { timeZoneId = "Europe/Istanbul" });

        Assert.Equal(HttpStatusCode.OK, update.StatusCode);
        Assert.Equal(
            "Europe/Istanbul",
            (await JsonAsync(update)).GetProperty("data").GetProperty("timeZoneId").GetString());

        using var read = await SendAsync(token, HttpMethod.Get, "/api/v1/user-preferences");
        Assert.Equal(HttpStatusCode.OK, read.StatusCode);
        Assert.Equal(
            "Europe/Istanbul",
            (await JsonAsync(read)).GetProperty("data").GetProperty("timeZoneId").GetString());
    }

    [Fact]
    public async Task InvalidTimeZoneReturnsValidationProblem()
    {
        var token = await RegisterAsync("users-invalid-timezone@example.com");

        using var response = await SendAsync(
            token,
            HttpMethod.Put,
            "/api/v1/user-preferences/time-zone",
            new { timeZoneId = "Not/A_Real_Time_Zone" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.True((await JsonAsync(response)).TryGetProperty("errors", out _));
    }

    [Fact]
    public async Task ExamPreparationPreferencesCanBeUpdatedAndReadBack()
    {
        var token = await RegisterAsync("users-exam-preferences@example.com");

        using var update = await SendAsync(
            token,
            HttpMethod.Put,
            "/api/v1/user-preferences/exam-preparation",
            new
            {
                examType = "KPSS",
                targetNet = 82.5m,
                examDate = "2027-09-12"
            });

        Assert.Equal(HttpStatusCode.OK, update.StatusCode);
        var updated = (await JsonAsync(update)).GetProperty("data");
        Assert.Equal("KPSS", updated.GetProperty("examType").GetString());
        Assert.Equal(82.5m, updated.GetProperty("targetNet").GetDecimal());

        using var read = await SendAsync(
            token,
            HttpMethod.Get,
            "/api/v1/user-preferences/exam-preparation");

        Assert.Equal(HttpStatusCode.OK, read.StatusCode);
        Assert.Equal(
            "KPSS",
            (await JsonAsync(read)).GetProperty("data").GetProperty("examType").GetString());
    }

    [Fact]
    public async Task InvalidExamPreparationPreferencesReturnValidationProblem()
    {
        var token = await RegisterAsync("users-invalid-exam@example.com");

        using var response = await SendAsync(
            token,
            HttpMethod.Put,
            "/api/v1/user-preferences/exam-preparation",
            new
            {
                examType = "INVALID",
                targetNet = -1,
                examDate = "2200-01-01"
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.True((await JsonAsync(response)).TryGetProperty("errors", out _));
    }

    private async Task<string> RegisterAsync(string email)
    {
        using var response = await client.PostAsJsonAsync(
            "/api/v1/auth/register",
            new { email, password = Password });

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
