using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using PersonalHub.Tests.Auth;

namespace PersonalHub.Tests.DailyTimeline;

/// <summary>Tekrarlayan planlar ve tekil plan uç noktaları; gerçek API hattı + SQLite üzerinde.</summary>
public sealed class RecurringPlanApiTests : IDisposable
{
    // 2026-10-19 Pazartesi … 2026-10-25 Pazar.
    private const string Monday = "2026-10-19";
    private const string Wednesday = "2026-10-21";
    private const string Friday = "2026-10-23";
    private readonly AuthApiFactory factory = new();
    private readonly HttpClient client;

    public RecurringPlanApiTests() => client = factory.CreateClient();

    public void Dispose()
    {
        client.Dispose();
        factory.Dispose();
    }

    [Fact]
    public async Task RecurringPlan_AppearsOnSelectedWeekdays_WithoutStoringDays()
    {
        var token = await RegisterAsync("tekrar@example.com");
        var ruleId = await CreateRunningPlanAsync(token, [1, 3, 5]);

        var wednesday = await GetDayAsync(token, Wednesday);
        var instance = Assert.Single(wednesday.GetProperty("activities").EnumerateArray());
        Assert.Equal("Sabah koşusu", instance.GetProperty("title").GetString());
        Assert.Equal("07:00", instance.GetProperty("start").GetString());
        Assert.True(instance.GetProperty("isRecurringInstance").GetBoolean());
        Assert.Equal(ruleId, instance.GetProperty("recurringPlanId").GetGuid());
        Assert.Equal(JsonValueKind.Null, wednesday.GetProperty("updatedAt").ValueKind);

        Assert.Equal(JsonValueKind.Null, (await GetDayDataAsync(token, "2026-10-20")).ValueKind);
        Assert.Equal(JsonValueKind.Null, (await GetDayDataAsync(token, "2026-10-12")).ValueKind);
    }

    [Fact]
    public async Task CompletingOrDeletingAnInstance_AffectsOnlyThatDay()
    {
        var token = await RegisterAsync("ornek@example.com");
        await CreateRunningPlanAsync(token, [1, 3, 5]);

        var wednesdayId = InstanceId(await GetDayAsync(token, Wednesday));
        using (var complete = await SendAsync(token, HttpMethod.Put, $"/api/v1/daily-timeline/{Wednesday}/activities/{wednesdayId}",
                   new { title = "Sabah koşusu", type = "sport", start = "07:00", end = "07:45", status = "completed" }))
            Assert.Equal(HttpStatusCode.OK, complete.StatusCode);

        var completed = Assert.Single((await GetDayAsync(token, Wednesday)).GetProperty("activities").EnumerateArray());
        Assert.Equal("completed", completed.GetProperty("status").GetString());
        Assert.False(completed.GetProperty("isRecurringInstance").GetBoolean());

        var fridayId = InstanceId(await GetDayAsync(token, Friday));
        using (var delete = await SendAsync(token, HttpMethod.Delete, $"/api/v1/daily-timeline/{Friday}/activities/{fridayId}"))
            Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);

        Assert.Empty((await GetDayAsync(token, Friday)).GetProperty("activities").EnumerateArray());
        Assert.True((await GetDayAsync(token, "2026-10-26")).GetProperty("activities")[0].GetProperty("isRecurringInstance").GetBoolean());
    }

    [Fact]
    public async Task UpdateFromDate_KeepsEarlierDays()
    {
        var token = await RegisterAsync("duzenle@example.com");
        var ruleId = await CreateRunningPlanAsync(token, [1, 3, 5]);

        // Çarşamba tamamlanmış (kalıcı) örnek olsun.
        await SendAsync(token, HttpMethod.Put, $"/api/v1/daily-timeline/{Wednesday}/activities/{InstanceId(await GetDayAsync(token, Wednesday))}",
            new { title = "Sabah koşusu", type = "sport", start = "07:00", end = "07:45", status = "completed" });

        using var update = await SendAsync(token, HttpMethod.Put, $"/api/v1/recurring-plans/{ruleId}?from={Friday}",
            new { title = "Yürüyüş", type = "sport", start = "08:00", end = "08:30", weekdays = new[] { 5, 7 } });
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);
        var newRuleId = (await DataAsync(update)).GetProperty("plan").GetProperty("id").GetGuid();
        Assert.NotEqual(ruleId, newRuleId);

        Assert.Equal("Sabah koşusu", Titles(await GetDayAsync(token, Monday)).Single());
        Assert.Equal("Sabah koşusu", Titles(await GetDayAsync(token, Wednesday)).Single());
        Assert.Equal("Yürüyüş", Titles(await GetDayAsync(token, Friday)).Single());
        Assert.Equal("Yürüyüş", Titles(await GetDayAsync(token, "2026-10-25")).Single());
        Assert.Equal(JsonValueKind.Null, (await GetDayDataAsync(token, "2026-10-26")).ValueKind);

        using var list = await SendAsync(token, HttpMethod.Get, "/api/v1/recurring-plans");
        var plans = (await DataAsync(list)).EnumerateArray().ToList();
        Assert.Equal(2, plans.Count);
        Assert.Equal("2026-10-22", plans.Single(plan => plan.GetProperty("id").GetGuid() == ruleId).GetProperty("endDate").GetString());
    }

    [Fact]
    public async Task EndDate_LimitsRepeat_AndUpdateReplacesIt()
    {
        var token = await RegisterAsync("bitis@example.com");
        using var create = await SendAsync(token, HttpMethod.Post, "/api/v1/recurring-plans",
            new { title = "İngilizce", type = "language", weekdays = new[] { 1, 3, 5 }, startDate = Monday, endDate = "2026-10-25" });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var ruleId = (await DataAsync(create)).GetProperty("plan").GetProperty("id").GetGuid();
        Assert.Equal("İngilizce", Titles(await GetDayAsync(token, Friday)).Single());
        Assert.Equal(JsonValueKind.Null, (await GetDayDataAsync(token, "2026-10-26")).ValueKind);

        // Başlangıç gününden yapılan değişiklik bitişi uzatır.
        using (var extend = await SendAsync(token, HttpMethod.Put, $"/api/v1/recurring-plans/{ruleId}?from={Monday}",
                   new { title = "İngilizce", type = "language", weekdays = new[] { 1, 3, 5 }, endDate = "2026-11-01" }))
        {
            Assert.Equal(HttpStatusCode.OK, extend.StatusCode);
            Assert.Equal("2026-11-01", (await DataAsync(extend)).GetProperty("plan").GetProperty("endDate").GetString());
        }
        Assert.Equal("İngilizce", Titles(await GetDayAsync(token, "2026-10-26")).Single());

        // Sonraki bir günden bitiş kaldırılınca yeni kural süresiz olur.
        using (var open = await SendAsync(token, HttpMethod.Put, $"/api/v1/recurring-plans/{ruleId}?from={Friday}",
                   new { title = "İngilizce", type = "language", weekdays = new[] { 5 } }))
        {
            Assert.Equal(HttpStatusCode.OK, open.StatusCode);
            Assert.Equal(JsonValueKind.Null, (await DataAsync(open)).GetProperty("plan").GetProperty("endDate").ValueKind);
        }
        Assert.Equal("İngilizce", Titles(await GetDayAsync(token, "2026-12-04")).Single());
    }

    [Fact]
    public async Task UpdateWithEndDateBeforeChangeDay_IsRejected()
    {
        var token = await RegisterAsync("erken-bitis@example.com");
        var ruleId = await CreateRunningPlanAsync(token, [1, 3, 5]);
        using var update = await SendAsync(token, HttpMethod.Put, $"/api/v1/recurring-plans/{ruleId}?from={Friday}",
            new { title = "Sabah koşusu", type = "sport", start = "07:00", end = "07:45", weekdays = new[] { 5 }, endDate = Wednesday });
        Assert.Equal(HttpStatusCode.BadRequest, update.StatusCode);
    }

    [Fact]
    public async Task UpdateWithoutWeekdays_EndsRepeatAndKeepsThatDayAsSinglePlan()
    {
        var token = await RegisterAsync("bitir@example.com");
        var ruleId = await CreateRunningPlanAsync(token, [1, 3, 5]);

        using var update = await SendAsync(token, HttpMethod.Put, $"/api/v1/recurring-plans/{ruleId}?from={Wednesday}",
            new { title = "Son koşu", type = "sport", start = "07:00", end = "07:45", weekdays = Array.Empty<int>() });
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);
        Assert.Equal(JsonValueKind.Null, (await DataAsync(update)).GetProperty("plan").ValueKind);

        var single = Assert.Single((await GetDayAsync(token, Wednesday)).GetProperty("activities").EnumerateArray());
        Assert.Equal("Son koşu", single.GetProperty("title").GetString());
        Assert.Equal(JsonValueKind.Null, single.GetProperty("recurringPlanId").ValueKind);
        Assert.Equal(JsonValueKind.Null, (await GetDayDataAsync(token, Friday)).ValueKind);
        Assert.Equal("Sabah koşusu", Titles(await GetDayAsync(token, Monday)).Single());
    }

    [Fact]
    public async Task EndingRepeat_UsesClientIdForThatDaysSinglePlan()
    {
        var token = await RegisterAsync("tekil-kimlik@example.com");
        var ruleId = await CreateRunningPlanAsync(token, [1, 3, 5]);
        var singleId = Guid.NewGuid();

        using var update = await SendAsync(token, HttpMethod.Put, $"/api/v1/recurring-plans/{ruleId}?from={Wednesday}",
            new { title = "Son koşu", type = "sport", weekdays = Array.Empty<int>(), singleActivityId = singleId });
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);

        var single = Assert.Single((await GetDayAsync(token, Wednesday)).GetProperty("activities").EnumerateArray());
        Assert.Equal(singleId, single.GetProperty("id").GetGuid());
    }

    [Fact]
    public async Task DeleteFrom_KeepsCompletedInstanceAsSinglePlan()
    {
        var token = await RegisterAsync("tamamlanmis@example.com");
        var ruleId = await CreateRunningPlanAsync(token, [1, 3, 5]);
        var wednesdayId = InstanceId(await GetDayAsync(token, Wednesday));
        await SendAsync(token, HttpMethod.Put, $"/api/v1/daily-timeline/{Wednesday}/activities/{wednesdayId}",
            new { title = "Sabah koşusu", type = "sport", start = "07:00", end = "07:45", status = "completed" });
        var completedId = InstanceId(await GetDayAsync(token, Wednesday));

        using (var delete = await SendAsync(token, HttpMethod.Delete, $"/api/v1/recurring-plans/{ruleId}?from={Wednesday}"))
            Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);

        var kept = Assert.Single((await GetDayAsync(token, Wednesday)).GetProperty("activities").EnumerateArray());
        Assert.Equal(completedId, kept.GetProperty("id").GetGuid());
        Assert.Equal("completed", kept.GetProperty("status").GetString());
        Assert.Equal(JsonValueKind.Null, kept.GetProperty("recurringPlanId").ValueKind);
        Assert.Equal(JsonValueKind.Null, (await GetDayDataAsync(token, Friday)).ValueKind);
    }

    [Fact]
    public async Task DeleteFromStartDate_RemovesRuleEntirely()
    {
        var token = await RegisterAsync("sil@example.com");
        var ruleId = await CreateRunningPlanAsync(token, [1, 3, 5]);

        using var delete = await SendAsync(token, HttpMethod.Delete, $"/api/v1/recurring-plans/{ruleId}?from={Monday}");
        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);

        Assert.Equal(JsonValueKind.Null, (await GetDayDataAsync(token, Monday)).ValueKind);
        using var get = await SendAsync(token, HttpMethod.Get, $"/api/v1/recurring-plans/{ruleId}");
        Assert.Equal(HttpStatusCode.NotFound, get.StatusCode);
    }

    [Fact]
    public async Task SinglePlan_CanBeConvertedToRecurring()
    {
        var token = await RegisterAsync("donustur@example.com");
        using var add = await SendAsync(token, HttpMethod.Post, $"/api/v1/daily-timeline/{Monday}/activities",
            new { title = "Kitap okuma", type = "reading", targetUnit = "pages", targetValue = 20, sourceModuleKey = "library", sourceRecordId = "b1", sourceLabel = "Son İmparatorluk" });
        Assert.Equal(HttpStatusCode.Created, add.StatusCode);
        var activityId = (await DataAsync(add)).GetProperty("activityId").GetGuid();

        using var create = await SendAsync(token, HttpMethod.Post, "/api/v1/recurring-plans",
            new { title = "Kitap okuma", type = "reading", targetUnit = "pages", targetValue = 20, weekdays = new[] { 1, 2 }, startDate = Monday, replaceActivityId = activityId });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);

        var monday = Assert.Single((await GetDayAsync(token, Monday)).GetProperty("activities").EnumerateArray());
        Assert.True(monday.GetProperty("isRecurringInstance").GetBoolean());
        Assert.Equal(JsonValueKind.Null, monday.GetProperty("start").ValueKind);
        Assert.Equal("pages", monday.GetProperty("targetUnit").GetString());
        Assert.Equal(20, monday.GetProperty("targetValue").GetInt32());
        Assert.Equal("Kitap okuma", Titles(await GetDayAsync(token, "2026-10-20")).Single());
    }

    [Fact]
    public async Task ClientIds_MakeRetriesSafe()
    {
        var token = await RegisterAsync("tekrar-gonder@example.com");
        var ruleId = Guid.NewGuid();
        var body = new { id = ruleId, title = "Sabah koşusu", type = "sport", weekdays = new[] { 1, 3 }, startDate = Monday };

        using (var first = await SendAsync(token, HttpMethod.Post, "/api/v1/recurring-plans", body))
            Assert.Equal(ruleId, (await DataAsync(first)).GetProperty("plan").GetProperty("id").GetGuid());
        using (var retry = await SendAsync(token, HttpMethod.Post, "/api/v1/recurring-plans", body))
            Assert.Equal(HttpStatusCode.Created, retry.StatusCode);

        var newId = Guid.NewGuid();
        var update = new { title = "Yürüyüş", type = "sport", weekdays = new[] { 3 }, newPlanId = newId };
        using (var split = await SendAsync(token, HttpMethod.Put, $"/api/v1/recurring-plans/{ruleId}?from={Wednesday}", update))
            Assert.Equal(newId, (await DataAsync(split)).GetProperty("plan").GetProperty("id").GetGuid());
        using (var again = await SendAsync(token, HttpMethod.Put, $"/api/v1/recurring-plans/{ruleId}?from={Wednesday}", update))
            Assert.Equal(HttpStatusCode.OK, again.StatusCode);

        using var list = await SendAsync(token, HttpMethod.Get, "/api/v1/recurring-plans");
        Assert.Equal(2, (await DataAsync(list)).GetArrayLength());

        // Başka kullanıcı aynı kimliği kullanamaz.
        var other = await RegisterAsync("kimlik-cakisma@example.com");
        using var stolen = await SendAsync(other, HttpMethod.Post, "/api/v1/recurring-plans", body);
        Assert.Equal(HttpStatusCode.BadRequest, stolen.StatusCode);
    }

    [Fact]
    public async Task DaySave_AcceptsPlanClampedToEndOfDay()
    {
        var token = await RegisterAsync("gece@example.com");
        using var response = await SendAsync(token, HttpMethod.Put, $"/api/v1/daily-timeline/{Monday}", new
        {
            wakeTime = "07:00",
            sleepTime = "23:00",
            activities = new[] { new { id = Guid.NewGuid(), title = "Günlük", type = "other", start = "23:45", end = "23:59", status = "planned" } }
        });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task DaySave_RejectsStaleVersion_AndKeepsCategory()
    {
        var token = await RegisterAsync("surum@example.com");
        object Body(int expectedVersion, string title) => new
        {
            wakeTime = "07:00",
            sleepTime = "23:00",
            expectedVersion,
            activities = new[] { new { id = Guid.NewGuid(), title, type = "reading", category = "Kitaplar", status = "planned" } }
        };

        using (var first = await SendAsync(token, HttpMethod.Put, $"/api/v1/daily-timeline/{Monday}", Body(0, "Telefon")))
        {
            Assert.Equal(HttpStatusCode.OK, first.StatusCode);
            var day = await DataAsync(first);
            Assert.Equal(1, day.GetProperty("version").GetInt32());
            Assert.Equal("Kitaplar", day.GetProperty("activities")[0].GetProperty("category").GetString());
        }

        // İkinci cihaz hâlâ "kayıt yok" (0) sanıyor: reddedilir, ilk yazılan korunur.
        using (var stale = await SendAsync(token, HttpMethod.Put, $"/api/v1/daily-timeline/{Monday}", Body(0, "Tablet")))
            Assert.Equal(HttpStatusCode.Conflict, stale.StatusCode);
        Assert.Equal("Telefon", Titles(await GetDayAsync(token, Monday)).Single());

        using var fresh = await SendAsync(token, HttpMethod.Put, $"/api/v1/daily-timeline/{Monday}", Body(1, "Tablet"));
        Assert.Equal(2, (await DataAsync(fresh)).GetProperty("version").GetInt32());
    }

    [Fact]
    public async Task OtherUsers_CannotSeeOrChangeRules()
    {
        var owner = await RegisterAsync("sahip@example.com");
        var other = await RegisterAsync("diger@example.com");
        var ruleId = await CreateRunningPlanAsync(owner, [1]);

        using var get = await SendAsync(other, HttpMethod.Get, $"/api/v1/recurring-plans/{ruleId}");
        Assert.Equal(HttpStatusCode.NotFound, get.StatusCode);
        using var delete = await SendAsync(other, HttpMethod.Delete, $"/api/v1/recurring-plans/{ruleId}");
        Assert.Equal(HttpStatusCode.NotFound, delete.StatusCode);
        Assert.Equal(JsonValueKind.Null, (await GetDayDataAsync(other, Monday)).ValueKind);
    }

    [Theory]
    [InlineData("""{"title":"X","type":"sport","weekdays":[8]}""")]
    [InlineData("""{"title":"X","type":"sport","weekdays":[]}""")]
    [InlineData("""{"title":"X","type":"sport","weekdays":[1,1]}""")]
    [InlineData("""{"title":"X","type":"sport","weekdays":[1],"start":"07:00"}""")]
    [InlineData("""{"title":"X","type":"sport","weekdays":[1],"targetUnit":"pages"}""")]
    [InlineData("""{"title":"X","type":"uyku","weekdays":[1]}""")]
    public async Task InvalidRecurringPlan_IsRejected(string body)
    {
        var token = await RegisterAsync("gecersiz@example.com");
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/recurring-plans")
        {
            Content = new StringContent(body, System.Text.Encoding.UTF8, "application/json")
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private async Task<Guid> CreateRunningPlanAsync(string token, int[] weekdays)
    {
        using var response = await SendAsync(token, HttpMethod.Post, "/api/v1/recurring-plans",
            new { title = "Sabah koşusu", type = "sport", start = "07:00", end = "07:45", weekdays, startDate = Monday });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await DataAsync(response)).GetProperty("plan").GetProperty("id").GetGuid();
    }

    private async Task<JsonElement> GetDayAsync(string token, string date)
    {
        var day = await GetDayDataAsync(token, date);
        Assert.Equal(JsonValueKind.Object, day.ValueKind);
        return day;
    }

    private async Task<JsonElement> GetDayDataAsync(string token, string date)
    {
        using var response = await SendAsync(token, HttpMethod.Get, $"/api/v1/daily-timeline/{date}");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await DataAsync(response);
    }

    private static Guid InstanceId(JsonElement day) => day.GetProperty("activities")[0].GetProperty("id").GetGuid();

    private static string?[] Titles(JsonElement day) =>
        day.GetProperty("activities").EnumerateArray().Select(activity => activity.GetProperty("title").GetString()).ToArray();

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
