using FluentValidation;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Validation;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Infrastructure.Repositories;

namespace PersonalHub.Tests.Persistence;

/// <summary>Characterizes mock exam creation on a relational database.</summary>
public sealed class MockExamCreationTests
{
    private static readonly DateTime Now = new(2026, 10, 18, 12, 0, 0, DateTimeKind.Utc);
    private const string UserId = "user-1";

    [Fact]
    public async Task CreateMockExamResolvesEachResultsSubjectAndTopic()
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        await SeedSubjectsAsync(database);

        await using var context = database.CreateContext();
        var handler = new CreateMockExamCommandHandler(new SqlExamRepository(context), new SqlMockExamRepository(context), new DbContextUnitOfWork(context), new FixedTimeProvider(Now), new InlineValidator<CreateMockExamInput>());
        var exam = await handler.HandleAsync(new CreateMockExamCommand(UserId, CreateMockExamRequest(("tyt_math", "math_numbers"), ("tyt_turkish", null), ("tyt_math", null))));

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
        var handler = new CreateMockExamCommandHandler(new SqlExamRepository(context), new SqlMockExamRepository(context), new DbContextUnitOfWork(context), new FixedTimeProvider(Now), new InlineValidator<CreateMockExamInput>());
        database.ResetQueryCount();
        await handler.HandleAsync(new CreateMockExamCommand(UserId, CreateMockExamRequest(results)));
        return database.QueryCount;
    }

    internal static async Task SeedSubjectsAsync(SqliteTestDatabase database)
    {
        await using var seed = database.CreateContext();
        var math = ExamSubject.Create("tyt_math", PersonalHub.Modules.Exams.Domain.ExamType.Tyt, "Matematik", "calc");
        math.AddTopic("math_numbers", "Sayılar", 1);
        math.AddTopic("math_other_users", "Başkasının konusu", 2, ownerUserId: "someone-else");
        var turkish = ExamSubject.Create("tyt_turkish", PersonalHub.Modules.Exams.Domain.ExamType.Tyt, "Türkçe", "book");
        turkish.AddTopic("turkish_paragraph", "Paragraf", 1);
        seed.ExamSubjects.AddRange(math, turkish);
        await seed.SaveChangesAsync();
    }

    internal static CreateMockExamInput CreateMockExamRequest(params (string SubjectId, string? TopicId)[] results) =>
        new(PersonalHub.Modules.Exams.Contracts.ExamType.Tyt, PersonalHub.Modules.Exams.Contracts.MockExamScope.Subject, "TYT Deneme 1", Now, 135, null, null, null,
            results.Select(result => new MockExamResultInput(result.SubjectId, result.SubjectId, result.TopicId, null, 20, 5, 5, 40, null)).ToList());

    private sealed class DbContextUnitOfWork(PersonalHubDbContext context) : IUnitOfWork
    {
        public Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
            context.SaveChangesAsync(cancellationToken);
    }
}
