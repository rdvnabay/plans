using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Modules.Exams.Commands;
using PersonalHub.Application.Modules.Exams.Contracts;
using PersonalHub.Application.Modules.Sports.Commands.ImportHuaweiActivities;
using PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure.Repositories;

namespace PersonalHub.Tests.Persistence;

/// <summary>Characterizes commands that write many rows per request on a relational database.</summary>
public sealed class BatchWriteCommandTests
{
    private static readonly DateTime Now = new(2026, 10, 18, 12, 0, 0, DateTimeKind.Utc);
    private const string UserId = "user-1";

    [Fact]
    public async Task CreateMockExamResolvesEachResultsSubjectAndTopic()
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        await SeedSubjectsAsync(database);

        await using var context = database.CreateContext();
        var handler = new CreateMockExamCommandHandler(new SqlExamRepository(context), new FixedTimeProvider(Now));
        var exam = await handler.HandleAsync(UserId, CreateMockExamRequest(("tyt_math", "math_numbers"), ("tyt_turkish", null), ("tyt_math", null)));

        Assert.Equal(["Matematik", "Türkçe", "Matematik"], exam.Results.Select(result => result.SubjectName));
        Assert.Equal(["Sayılar", null, null], exam.Results.Select(result => result.TopicName));
        Assert.Equal(1, await context.MockExams.CountAsync());
    }

    [Fact]
    public async Task CreateMockExamQueryCountDoesNotGrowWithResults()
    {
        var oneResult = await CountMockExamQueriesAsync(("tyt_math", null));
        var fourResults = await CountMockExamQueriesAsync(("tyt_math", "math_numbers"), ("tyt_turkish", null), ("tyt_math", null), ("tyt_turkish", "turkish_paragraph"));

        Assert.Equal(oneResult, fourResults);
    }

    private static async Task<int> CountMockExamQueriesAsync(params (string SubjectId, string? TopicId)[] results)
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        await SeedSubjectsAsync(database);
        await using var context = database.CreateContext();
        var handler = new CreateMockExamCommandHandler(new SqlExamRepository(context), new FixedTimeProvider(Now));
        database.ResetQueryCount();
        await handler.HandleAsync(UserId, CreateMockExamRequest(results));
        return database.QueryCount;
    }

    [Fact]
    public async Task ImportHuaweiStoresSessionsMirrorsActivitiesAndKeepsBestDistances()
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        await using (var seed = database.CreateContext())
        {
            seed.PersonalRecords.Add(new PersonalRecord { UserId = UserId, Branch = "Koşu", Title = "En Uzun Koşu Mesafesi", Value = 3, Unit = "km", AchievedAt = Now.AddDays(-30) });
            await seed.SaveChangesAsync();
        }

        await using var context = database.CreateContext();
        var imported = await CreateImportHandler(context).HandleAsync(new ImportHuaweiActivitiesCommand(UserId, new HuaweiSportImportRequest(
        [
            new("running", 30, null, 5, null, 300, Now.AddDays(-2), null),
            new("Running", 25, null, 4, null, 250, Now.AddDays(-1), null),
            new("walking", null, 1800, null, 2500, 120, Now.AddDays(-1), null),
            new("bike", 60, null, null, null, 500, Now, "Akşam turu")
        ])));

        Assert.Equal(["Koşu", "Koşu", "Yürüyüş", "Bisiklet"], imported.Select(session => session.Branch));
        Assert.Equal(4, await context.SportSessions.CountAsync());
        Assert.Equal(4, await context.StudySessions.CountAsync(activity => activity.ModuleType == ModuleType.Sports));
        var records = await context.PersonalRecords.AsNoTracking().OrderBy(record => record.Branch).ToListAsync();
        Assert.Collection(records,
            running => Assert.Equal(("Koşu", 5d, "km"), (running.Branch, running.Value, running.Unit)),
            walking => Assert.Equal(("Yürüyüş", 2.5d, "En Uzun Yürüyüş Mesafesi"), (walking.Branch, walking.Value, walking.Title)));
    }

    internal static ImportHuaweiActivitiesCommandHandler CreateImportHandler(PersonalHubDbContext context)
    {
        var transactionRunner = new EfTransactionRunner(context);
        var timeProvider = new FixedTimeProvider(Now);
        var recordHandler = new RecordSportSessionCommandHandler(
            new SqlSportRepository(context), new SqlStudySessionRepository(context), transactionRunner, timeProvider);
        return new ImportHuaweiActivitiesCommandHandler(recordHandler, transactionRunner, timeProvider);
    }

    internal static async Task SeedSubjectsAsync(SqliteTestDatabase database)
    {
        await using var seed = database.CreateContext();
        var math = ExamSubject.Create("tyt_math", ExamType.Tyt, "Matematik", "calc");
        math.AddTopic("math_numbers", "Sayılar", 1);
        math.AddTopic("math_other_users", "Başkasının konusu", 2, ownerUserId: "someone-else");
        var turkish = ExamSubject.Create("tyt_turkish", ExamType.Tyt, "Türkçe", "book");
        turkish.AddTopic("turkish_paragraph", "Paragraf", 1);
        seed.ExamSubjects.AddRange(math, turkish);
        await seed.SaveChangesAsync();
    }

    internal static CreateMockExamRequest CreateMockExamRequest(params (string SubjectId, string? TopicId)[] results) =>
        new(ExamType.Tyt, MockExamScope.Subject, "TYT Deneme 1", Now, 135, null, null, null,
            results.Select(result => new MockExamResultInput(result.SubjectId, result.SubjectId, result.TopicId, null, 20, 5, 5, 40, null)).ToList());
}
