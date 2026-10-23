using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using PersonalHub.Tests.Auth;

namespace PersonalHub.Tests.DailyTimeline;

/// <summary>Branches of recurring-plan conversion and splitting not covered by <see cref="RecurringPlanApiTests"/>.</summary>
public sealed class RecurringPlanEdgeCaseTests : IDisposable
{
    // 2026-10-19 Pazartesi … 2026-10-25 Pazar.
    private const string Monday = "2026-10-19";
    private const string Wednesday = "2026-10-21";
    private const string Friday = "2026-10-23";
    private const string Sunday = "2026-10-25";
    private readonly AuthApiFactory factory = new();
    private readonly HttpClient client;

    public RecurringPlanEdgeCaseTests() => client = factory.CreateClient();

    public void Dispose()
    {
        client.Dispose();
        factory.Dispose();
    }

    [Fact]
    public async Task ConvertingOnDayOutsideWeekdays_KeepsThatDaysPlanAsSingle()
    {
        var token = await RegisterAsync("donustur-disari@example.com");
        var activityId = await AddSinglePlanAsync(token, Monday, "Kitap");

        using var create = await SendAsync(token, HttpMethod.Post, "/api/v1/recurring-plans",
            new { title = "Kitap okuma", type = "reading", weekdays = new[] { 3 }, startDate = Monday, replaceActivityId = activityId });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);

        var monday = Assert.Single(Activities(await GetDayAsync(token, Monday)));
        Assert.Equal(activityId, monday.GetProperty("id").GetGuid());
        Assert.Equal("Kitap okuma", monday.GetProperty("title").GetString());
        Assert.False(monday.GetProperty("isRecurringInstance").GetBoolean());
        Assert.True(Assert.Single(Activities(await GetDayAsync(token, Wednesday))).GetProperty("isRecurringInstance").GetBoolean());
    }

    [Fact]
    public async Task ConvertingCompletedSinglePlan_KeepsItCompletedAsThatDaysInstance()
    {
        var token = await RegisterAsync("donustur-tamam@example.com");
        var activityId = await AddSinglePlanAsync(token, Monday, "Kitap");
        await CompleteAsync(token, Monday, activityId, "Kitap");

        using var create = await SendAsync(token, HttpMethod.Post, "/api/v1/recurring-plans",
            new { title = "Kitap okuma", type = "reading", weekdays = new[] { 1 }, startDate = Monday, replaceActivityId = activityId });
        var ruleId = (await DataAsync(create)).GetProperty("plan").GetProperty("id").GetGuid();

        var monday = Assert.Single(Activities(await GetDayAsync(token, Monday)));
        Assert.Equal(activityId, monday.GetProperty("id").GetGuid());
        Assert.Equal("completed", monday.GetProperty("status").GetString());
        Assert.Equal(ruleId, monday.GetProperty("recurringPlanId").GetGuid());
        Assert.Equal("Kitap okuma", Assert.Single(Activities(await GetDayAsync(token, "2026-10-26"))).GetProperty("title").GetString());
    }

    [Fact]
    public async Task OwnerCanReadPlanById()
    {
        var token = await RegisterAsync("plan-oku@example.com");
        var ruleId = await CreateRunningPlanAsync(token);

        using var get = await SendAsync(token, HttpMethod.Get, $"/api/v1/recurring-plans/{ruleId}");

        Assert.Equal(HttpStatusCode.OK, get.StatusCode);
        var plan = await DataAsync(get);
        Assert.Equal(("Sabah koşusu", Monday), (plan.GetProperty("title").GetString(), plan.GetProperty("startDate").GetString()));
    }

    [Fact]
    public async Task SplittingAwayFromCompletedInstance_KeepsItAsSinglePlan()
    {
        var token = await RegisterAsync("bol-tamam@example.com");
        var ruleId = await CreateRunningPlanAsync(token);
        await CompleteAsync(token, Friday, InstanceId(await GetDayAsync(token, Friday)), "Sabah koşusu");

        using var update = await SendAsync(token, HttpMethod.Put, $"/api/v1/recurring-plans/{ruleId}?from={Friday}",
            new { title = "Yürüyüş", type = "sport", weekdays = new[] { 7 } });
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);

        var friday = Assert.Single(Activities(await GetDayAsync(token, Friday)));
        Assert.Equal(("Sabah koşusu", "completed"), (friday.GetProperty("title").GetString(), friday.GetProperty("status").GetString()));
        Assert.Equal(JsonValueKind.Null, friday.GetProperty("recurringPlanId").ValueKind);
        Assert.Equal("Yürüyüş", Assert.Single(Activities(await GetDayAsync(token, Sunday))).GetProperty("title").GetString());
    }

    [Fact]
    public async Task SplittingAwayFromPlannedInstance_RemovesIt()
    {
        var token = await RegisterAsync("bol-plan@example.com");
        var ruleId = await CreateRunningPlanAsync(token);
        var fridayId = InstanceId(await GetDayAsync(token, Friday));
        using (var edit = await SendAsync(token, HttpMethod.Put, $"/api/v1/daily-timeline/{Friday}/activities/{fridayId}",
                   new { title = "Uzun koşu", type = "sport", start = "07:00", end = "08:30", status = "planned" }))
            Assert.Equal(HttpStatusCode.OK, edit.StatusCode);

        using var update = await SendAsync(token, HttpMethod.Put, $"/api/v1/recurring-plans/{ruleId}?from={Friday}",
            new { title = "Yürüyüş", type = "sport", weekdays = new[] { 7 } });
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);

        Assert.Empty(Activities(await GetDayAsync(token, Friday)));
        Assert.Equal("Sabah koşusu", Assert.Single(Activities(await GetDayAsync(token, Wednesday))).GetProperty("title").GetString());
    }

    private async Task<Guid> CreateRunningPlanAsync(string token)
    {
        using var response = await SendAsync(token, HttpMethod.Post, "/api/v1/recurring-plans",
            new { title = "Sabah koşusu", type = "sport", start = "07:00", end = "07:45", weekdays = new[] { 1, 3, 5 }, startDate = Monday });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await DataAsync(response)).GetProperty("plan").GetProperty("id").GetGuid();
    }

    private async Task<Guid> AddSinglePlanAsync(string token, string date, string title)
    {
        using var response = await SendAsync(token, HttpMethod.Post, $"/api/v1/daily-timeline/{date}/activities", new { title, type = "reading" });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await DataAsync(response)).GetProperty("activityId").GetGuid();
    }

    private async Task CompleteAsync(string token, string date, Guid activityId, string title)
    {
        using var response = await SendAsync(token, HttpMethod.Put, $"/api/v1/daily-timeline/{date}/activities/{activityId}",
            new { title, type = "sport", start = "07:00", end = "07:45", status = "completed" });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    private async Task<JsonElement> GetDayAsync(string token, string date)
    {
        using var response = await SendAsync(token, HttpMethod.Get, $"/api/v1/daily-timeline/{date}");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await DataAsync(response);
    }

    private static JsonElement[] Activities(JsonElement day) =>
        day.GetProperty("activities").EnumerateArray().Select(activity => activity.Clone()).ToArray();

    private static Guid InstanceId(JsonElement day) => day.GetProperty("activities")[0].GetProperty("id").GetGuid();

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
