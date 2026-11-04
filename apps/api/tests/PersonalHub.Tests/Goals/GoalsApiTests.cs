using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using PersonalHub.Tests.Auth;

namespace PersonalHub.Tests.Goals;

/// <summary>Pins the Goals Minimal API routes, response shapes, ownership and validation behavior.</summary>
public sealed class GoalsApiTests : IDisposable
{
    private readonly AuthApiFactory factory = new();
    private readonly HttpClient client;

    public GoalsApiTests() => client = factory.CreateClient();

    public void Dispose()
    {
        client.Dispose();
        factory.Dispose();
    }

    [Fact]
    public async Task GoalCanBeCreatedListedReadUpdatedAndDeleted()
    {
        var token = await RegisterAsync("hedef-akis@example.com");

        using var created = await SendAsync(token, HttpMethod.Post, "/api/v1/goals",
            new { moduleKey = "library", title = "Her gün kitap oku", periodType = "weekly", targetMinutes = 300 });

        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        Assert.NotNull(created.Headers.Location);

        var createdData = await DataAsync(created);
        var goalId = createdData.GetProperty("id").GetString();
        Assert.False(string.IsNullOrWhiteSpace(goalId));
        Assert.EndsWith($"/api/v1/goals/{goalId}", created.Headers.Location!.ToString(), StringComparison.Ordinal);

        using var get = await SendAsync(token, HttpMethod.Get, $"/api/v1/goals/{goalId}");
        Assert.Equal(HttpStatusCode.OK, get.StatusCode);
        Assert.Equal("Her gün kitap oku", (await DataAsync(get)).GetProperty("title").GetString());

        using var update = await SendAsync(token, HttpMethod.Put, $"/api/v1/goals/{goalId}",
            new { title = "Haftada kitap oku", periodType = "monthly", targetMinutes = 600 });
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);
        Assert.Equal("Haftada kitap oku", (await DataAsync(update)).GetProperty("title").GetString());

        using var list = await SendAsync(token, HttpMethod.Get, "/api/v1/goals");
        Assert.Equal(HttpStatusCode.OK, list.StatusCode);
        var listData = await DataAsync(list);
        Assert.Equal(1, listData.GetProperty("totalGoals").GetInt32());
        Assert.Equal(goalId, listData.GetProperty("goals")[0].GetProperty("id").GetString());

        using var delete = await SendAsync(token, HttpMethod.Delete, $"/api/v1/goals/{goalId}");
        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);

        using var missing = await SendAsync(token, HttpMethod.Get, $"/api/v1/goals/{goalId}");
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
    }

    [Fact]
    public async Task GoalEndpointsRequireAuthentication()
    {
        using var list = await client.GetAsync("/api/v1/goals");
        using var create = await client.PostAsJsonAsync("/api/v1/goals",
            new { moduleKey = "library", title = "Kitap", periodType = "weekly", targetMinutes = 60 });

        Assert.Equal(HttpStatusCode.Unauthorized, list.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, create.StatusCode);
    }

    [Fact]
    public async Task InvalidCreateAndUpdateRequestsReturnValidationProblem()
    {
        var token = await RegisterAsync("hedef-dogrulama@example.com");

        using var invalidCreate = await SendAsync(token, HttpMethod.Post, "/api/v1/goals",
            new { moduleKey = "unknown", title = "", periodType = "daily", targetMinutes = 0 });

        Assert.Equal(HttpStatusCode.BadRequest, invalidCreate.StatusCode);
        var createProblem = await ProblemAsync(invalidCreate);
        Assert.True(createProblem.GetProperty("errors").TryGetProperty("ModuleKey", out _));
        Assert.True(createProblem.GetProperty("errors").TryGetProperty("Title", out _));
        Assert.True(createProblem.GetProperty("errors").TryGetProperty("PeriodType", out _));
        Assert.True(createProblem.GetProperty("errors").TryGetProperty("TargetMinutes", out _));

        using var created = await SendAsync(token, HttpMethod.Post, "/api/v1/goals",
            new { moduleKey = "library", title = "Kitap", periodType = "weekly", targetMinutes = 60 });
        var goalId = (await DataAsync(created)).GetProperty("id").GetString();

        using var invalidUpdate = await SendAsync(token, HttpMethod.Put, $"/api/v1/goals/{goalId}",
            new { title = "", periodType = "daily", targetMinutes = 0 });

        Assert.Equal(HttpStatusCode.BadRequest, invalidUpdate.StatusCode);
        var updateProblem = await ProblemAsync(invalidUpdate);
        Assert.True(updateProblem.GetProperty("errors").TryGetProperty("Title", out _));
        Assert.True(updateProblem.GetProperty("errors").TryGetProperty("PeriodType", out _));
        Assert.True(updateProblem.GetProperty("errors").TryGetProperty("TargetMinutes", out _));
    }

    [Fact]
    public async Task UserCannotReadUpdateOrDeleteAnotherUsersGoal()
    {
        var owner = await RegisterAsync("hedef-sahip@example.com");
        var other = await RegisterAsync("hedef-diger@example.com");

        using var created = await SendAsync(owner, HttpMethod.Post, "/api/v1/goals",
            new { moduleKey = "library", title = "Kitap oku", periodType = "weekly", targetMinutes = 120 });
        var goalId = (await DataAsync(created)).GetProperty("id").GetString();

        using var get = await SendAsync(other, HttpMethod.Get, $"/api/v1/goals/{goalId}");
        using var update = await SendAsync(other, HttpMethod.Put, $"/api/v1/goals/{goalId}",
            new { title = "Başkasının hedefi", periodType = "weekly", targetMinutes = 120 });
        using var delete = await SendAsync(other, HttpMethod.Delete, $"/api/v1/goals/{goalId}");

        Assert.Equal(HttpStatusCode.NotFound, get.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, update.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, delete.StatusCode);
    }

    private async Task<string> RegisterAsync(string email)
    {
        using var response = await client.PostAsJsonAsync(
            "/api/v1/auth/register",
            new { email, password = "Guclu-Sifre-2026" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<JsonElement>())
            .GetProperty("accessToken")
            .GetString()!;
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

    private static async Task<JsonElement> DataAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>())
        .GetProperty("data")
        .Clone();

    private static async Task<JsonElement> ProblemAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>()).Clone();
}
