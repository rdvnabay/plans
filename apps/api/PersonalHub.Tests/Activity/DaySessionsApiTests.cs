using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using PersonalHub.Tests.Auth;

namespace PersonalHub.Tests.Activity;

/// <summary>Günlük aktivite listesi: /api/v1/sessions?date= kullanıcının saat dilimine göre o günü döndürür.</summary>
public sealed class DaySessionsApiTests : IDisposable
{
    private readonly AuthApiFactory factory = new();
    private readonly HttpClient client;

    public DaySessionsApiTests() => client = factory.CreateClient();

    public void Dispose()
    {
        client.Dispose();
        factory.Dispose();
    }

    [Fact]
    public async Task DateFilter_UsesUserLocalDay_AndOrdersOldestFirst()
    {
        var token = await RegisterAsync("gunluk@example.com");
        // Varsayılan saat dilimi Europe/Istanbul (UTC+3): 21:30Z bir sonraki günün 00:30'udur.
        await RecordExamAsync(token, "Matematik", "2026-10-16T20:30:00Z");
        await RecordExamAsync(token, "Fizik", "2026-10-16T21:30:00Z");
        await RecordExamAsync(token, "Kimya", "2026-10-17T15:00:00Z");

        Assert.Equal(["Matematik"], await SubjectsOnAsync(token, "2026-10-16"));
        Assert.Equal(["Fizik", "Kimya"], await SubjectsOnAsync(token, "2026-10-17"));

        using var all = await SendAsync(token, HttpMethod.Get, "/api/v1/sessions");
        Assert.Equal(3, (await all.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").GetArrayLength());
    }

    [Fact]
    public async Task SportSession_IsMirroredOnItsWorkoutDay_AndFollowsUpdatesAndDeletes()
    {
        var token = await RegisterAsync("spor-gunluk@example.com");
        using var created = await SendAsync(token, HttpMethod.Post, "/api/v1/sports/sessions",
            new { branch = "Koşu", durationMinutes = 30, distanceKm = 5, notes = "Sabah", sessionDate = "2026-10-15T05:00:00Z" });
        Assert.True(created.IsSuccessStatusCode, await created.Content.ReadAsStringAsync());
        var sportId = (await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").GetProperty("id").GetGuid();

        // Geçmiş güne girilen antrenman, kaydın girildiği güne değil antrenman gününe düşer.
        var entry = Assert.Single(await SessionsOnAsync(token, "2026-10-15"));
        Assert.Equal("Koşu Seansı", entry.GetProperty("subjectName").GetString());
        Assert.Equal(30, entry.GetProperty("durationMinutes").GetInt32());
        Assert.Equal(sportId, entry.GetProperty("sourceRecordId").GetGuid());

        using (var update = await SendAsync(token, HttpMethod.Put, $"/api/v1/sports/sessions/{sportId}",
                   new { branch = "Koşu", durationMinutes = 60, distanceKm = 10.0, caloriesBurned = (int?)null, notes = "Sabah + akşam", sessionDate = (string?)null }))
            Assert.True(update.IsSuccessStatusCode, await update.Content.ReadAsStringAsync());
        var updated = Assert.Single(await SessionsOnAsync(token, "2026-10-15"));
        Assert.Equal(60, updated.GetProperty("durationMinutes").GetInt32());
        Assert.Equal("Sabah + akşam", updated.GetProperty("notes").GetString());

        // Tarihi değiştirilen antrenman günlükte de taşınır.
        using (var move = await SendAsync(token, HttpMethod.Put, $"/api/v1/sports/sessions/{sportId}",
                   new { branch = "Yüzme", durationMinutes = 45, distanceKm = 1.0, caloriesBurned = (int?)null, notes = (string?)null, sessionDate = "2026-10-14T06:00:00Z" }))
            Assert.True(move.IsSuccessStatusCode, await move.Content.ReadAsStringAsync());
        Assert.Empty(await SessionsOnAsync(token, "2026-10-15"));
        Assert.Equal("Yüzme Seansı", Assert.Single(await SessionsOnAsync(token, "2026-10-14")).GetProperty("subjectName").GetString());

        using (var delete = await SendAsync(token, HttpMethod.Delete, $"/api/v1/sports/sessions/{sportId}"))
            Assert.True(delete.IsSuccessStatusCode);
        Assert.Empty(await SessionsOnAsync(token, "2026-10-14"));
    }

    [Fact]
    public async Task Records_KeepThePlanBlockTheyFulfil()
    {
        var token = await RegisterAsync("plan-bagi@example.com");
        var examPlan = Guid.NewGuid();
        var readingPlan = Guid.NewGuid();
        var languagePlan = Guid.NewGuid();
        var sportPlan = Guid.NewGuid();

        using (var exam = await SendAsync(token, HttpMethod.Post, "/api/v1/sessions", new
        {
            moduleType = "exam",
            subjectId = "turev",
            subjectName = "Türev",
            durationMinutes = 40,
            correctCount = 30,
            incorrectCount = 8,
            emptyCount = 2,
            totalCount = 40,
            sessionDate = "2026-10-15T07:00:00Z",
            planBlockId = examPlan
        }))
            Assert.True(exam.IsSuccessStatusCode, await exam.Content.ReadAsStringAsync());

        using var book = await SendAsync(token, HttpMethod.Post, "/api/v1/books",
            new { title = "Suç ve Ceza", author = "Dostoyevski", isbn = (string?)null, category = (string?)null, totalPages = 600, status = 2 });
        Assert.True(book.IsSuccessStatusCode, await book.Content.ReadAsStringAsync());
        var bookId = (await book.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").GetProperty("id").GetGuid();
        // Aynı günün ikinci okuması ilk bağlanan planı korur.
        foreach (var (page, plan) in new[] { (20, (Guid?)readingPlan), (35, (Guid?)Guid.NewGuid()) })
        {
            using var reading = await SendAsync(token, HttpMethod.Post, $"/api/v1/books/{bookId}/sessions",
                new { newCurrentPage = page, durationMinutes = 15, notes = (string?)null, sessionDate = "2026-10-15T09:00:00Z", planBlockId = plan });
            Assert.True(reading.IsSuccessStatusCode, await reading.Content.ReadAsStringAsync());
        }

        using (var language = await SendAsync(token, HttpMethod.Post, "/api/v1/languages/en/sessions",
                   new { durationMinutes = 20, activityType = "listening", notes = (string?)null, sessionDate = "2026-10-15T10:00:00Z", planBlockId = languagePlan }))
            Assert.True(language.IsSuccessStatusCode, await language.Content.ReadAsStringAsync());

        using var sport = await SendAsync(token, HttpMethod.Post, "/api/v1/sports/sessions",
            new { branch = "Koşu", durationMinutes = 30, distanceKm = 5, notes = (string?)null, sessionDate = "2026-10-15T15:00:00Z", planBlockId = sportPlan });
        Assert.True(sport.IsSuccessStatusCode, await sport.Content.ReadAsStringAsync());
        Assert.Equal(sportPlan, (await sport.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").GetProperty("planBlockId").GetGuid());

        var plans = (await SessionsOnAsync(token, "2026-10-15"))
            .Where(entry => entry.TryGetProperty("planBlockId", out var id) && id.ValueKind == JsonValueKind.String)
            .ToDictionary(entry => entry.GetProperty("subjectId").GetString()!, entry => entry.GetProperty("planBlockId").GetGuid());
        Assert.Equal(examPlan, plans["turev"]);
        Assert.Equal(readingPlan, plans[bookId.ToString()]);
        Assert.Equal(languagePlan, plans["en"]);
    }

    private async Task<JsonElement[]> SessionsOnAsync(string token, string date)
    {
        using var response = await SendAsync(token, HttpMethod.Get, $"/api/v1/sessions?date={date}");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").EnumerateArray().Select(item => item.Clone()).ToArray();
    }

    private async Task<string?[]> SubjectsOnAsync(string token, string date)
    {
        using var response = await SendAsync(token, HttpMethod.Get, $"/api/v1/sessions?date={date}");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data").EnumerateArray()
            .Select(session => session.GetProperty("subjectName").GetString())
            .ToArray();
    }

    private async Task RecordExamAsync(string token, string subject, string sessionDate)
    {
        using var response = await SendAsync(token, HttpMethod.Post, "/api/v1/sessions", new
        {
            moduleType = "exam",
            subjectId = subject.ToLowerInvariant(),
            subjectName = subject,
            durationMinutes = 30,
            correctCount = 10,
            incorrectCount = 2,
            emptyCount = 0,
            totalCount = 12,
            sessionDate
        });
        Assert.True(response.IsSuccessStatusCode, await response.Content.ReadAsStringAsync());
    }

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
