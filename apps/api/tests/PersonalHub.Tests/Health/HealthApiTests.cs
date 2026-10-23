using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using PersonalHub.Tests.Auth;

namespace PersonalHub.Tests.Health;

/// <summary>Pins the /api/v1/health contract (shapes and status codes) used by the mobile client.</summary>
public sealed class HealthApiTests : IDisposable
{
    private readonly AuthApiFactory factory = new();
    private readonly HttpClient client;

    public HealthApiTests() => client = factory.CreateClient();

    public void Dispose()
    {
        client.Dispose();
        factory.Dispose();
    }

    [Fact]
    public async Task SummaryStartsWithDefaultGoalAndNoEntries()
    {
        var token = await RegisterAsync("saglik-bos@example.com");

        var data = await GetSummaryAsync(token, "");

        Assert.Equal(8000, data.GetProperty("stepGoal").GetInt32());
        Assert.Equal(0, data.GetProperty("steps").GetArrayLength());
        Assert.Equal(0, data.GetProperty("weights").GetArrayLength());
    }

    [Fact]
    public async Task StepGoalIsStoredAndValidated()
    {
        var token = await RegisterAsync("saglik-hedef@example.com");

        using (var updated = await SendAsync(token, HttpMethod.Put, "/api/v1/health/settings/step-goal", 10000))
        {
            Assert.Equal(HttpStatusCode.OK, updated.StatusCode);
            Assert.Equal(10000, (await DataAsync(updated)).GetProperty("stepGoal").GetInt32());
        }
        using (var invalid = await SendAsync(token, HttpMethod.Put, "/api/v1/health/settings/step-goal", 100))
            Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);

        Assert.Equal(10000, (await GetSummaryAsync(token, "")).GetProperty("stepGoal").GetInt32());
    }

    [Fact]
    public async Task StepsAreUpsertedPerDayAndFilteredByRange()
    {
        var token = await RegisterAsync("saglik-adim@example.com");

        using (var first = await SendAsync(token, HttpMethod.Put, "/api/v1/health/steps", new { date = "2026-10-10", steps = 5000 }))
        {
            Assert.Equal(HttpStatusCode.OK, first.StatusCode);
            var data = await DataAsync(first);
            Assert.Equal(("2026-10-10", 5000), (data.GetProperty("date").GetString(), data.GetProperty("steps").GetInt32()));
        }
        using (await SendAsync(token, HttpMethod.Put, "/api/v1/health/steps", new { date = "2026-10-10", steps = 7000 })) { }
        using (await SendAsync(token, HttpMethod.Put, "/api/v1/health/steps", new { date = "2026-09-01", steps = 3000 })) { }
        using (var invalid = await SendAsync(token, HttpMethod.Put, "/api/v1/health/steps", new { date = "2026-10-11", steps = -1 }))
            Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);

        var steps = (await GetSummaryAsync(token, "?from=2026-10-01&to=2026-10-31")).GetProperty("steps");
        var entry = Assert.Single(steps.EnumerateArray());
        Assert.Equal(["id", "userId", "date", "steps"], entry.EnumerateObject().Select(property => property.Name));
        Assert.Equal(("2026-10-10", 7000), (entry.GetProperty("date").GetString(), entry.GetProperty("steps").GetInt32()));
    }

    [Fact]
    public async Task InvalidRangeIsRejected()
    {
        var token = await RegisterAsync("saglik-aralik@example.com");

        using var reversed = await SendAsync(token, HttpMethod.Get, "/api/v1/health?from=2026-10-10&to=2026-10-01");
        using var tooLong = await SendAsync(token, HttpMethod.Get, "/api/v1/health?from=2025-01-01&to=2026-10-01");

        Assert.Equal(HttpStatusCode.BadRequest, reversed.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, tooLong.StatusCode);
    }

    [Fact]
    public async Task WeightsAreAddedListedAndDeletedByOwnerOnly()
    {
        var owner = await RegisterAsync("saglik-kilo@example.com");
        var other = await RegisterAsync("saglik-baska@example.com");

        Guid weightId;
        using (var created = await SendAsync(owner, HttpMethod.Post, "/api/v1/health/weights", new { measuredAt = "2026-10-12T07:00:00Z", weightKg = 72.5m, note = " sabah " }))
        {
            Assert.Equal(HttpStatusCode.Created, created.StatusCode);
            var data = await DataAsync(created);
            Assert.Equal(["id", "measuredAt", "weightKg", "note"], data.EnumerateObject().Select(property => property.Name));
            Assert.Equal("sabah", data.GetProperty("note").GetString());
            weightId = data.GetProperty("id").GetGuid();
        }
        using (var invalid = await SendAsync(owner, HttpMethod.Post, "/api/v1/health/weights", new { measuredAt = "2026-10-12T07:00:00Z", weightKg = 10m }))
            Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);

        var weight = Assert.Single((await GetSummaryAsync(owner, "")).GetProperty("weights").EnumerateArray());
        Assert.Equal(["id", "userId", "measuredAt", "weightKg", "note"], weight.EnumerateObject().Select(property => property.Name));
        Assert.Equal(72.5m, weight.GetProperty("weightKg").GetDecimal());

        using (var foreign = await SendAsync(other, HttpMethod.Delete, $"/api/v1/health/weights/{weightId}"))
            Assert.Equal(HttpStatusCode.NotFound, foreign.StatusCode);
        using (var deleted = await SendAsync(owner, HttpMethod.Delete, $"/api/v1/health/weights/{weightId}"))
            Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        using (var again = await SendAsync(owner, HttpMethod.Delete, $"/api/v1/health/weights/{weightId}"))
            Assert.Equal(HttpStatusCode.NotFound, again.StatusCode);
    }

    [Fact]
    public async Task RejectedValuesReportTheField()
    {
        var token = await RegisterAsync("saglik-dogrulama@example.com");

        using var steps = await SendAsync(token, HttpMethod.Put, "/api/v1/health/steps", new { date = "2026-10-11", steps = -1 });
        using var note = await SendAsync(token, HttpMethod.Post, "/api/v1/health/weights", new { measuredAt = "2026-10-12T07:00:00Z", weightKg = 70m, note = new string('x', 241) });

        Assert.Equal(HttpStatusCode.BadRequest, steps.StatusCode);
        Assert.True((await steps.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errors").TryGetProperty("Steps", out _));
        Assert.Equal(HttpStatusCode.BadRequest, note.StatusCode);
        Assert.True((await note.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errors").TryGetProperty("Note", out _));
    }

    private async Task<JsonElement> GetSummaryAsync(string token, string query)
    {
        using var response = await SendAsync(token, HttpMethod.Get, $"/api/v1/health{query}");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await DataAsync(response);
    }

    private static async Task<JsonElement> DataAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").Clone();

    private async Task<HttpResponseMessage> SendAsync(string token, HttpMethod method, string path, object? body = null)
    {
        using var request = new HttpRequestMessage(method, path);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        if (body is not null) request.Content = JsonContent.Create(body);
        return await client.SendAsync(request);
    }

    private async Task<string> RegisterAsync(string email)
    {
        using var response = await client.PostAsJsonAsync("/api/v1/auth/register", new { email, password = "Guclu-Sifre-2026" });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("accessToken").GetString()!;
    }
}
