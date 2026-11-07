using FluentValidation;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Validation;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;
using PersonalHub.Modules.Exams.Infrastructure.Repositories;

namespace PersonalHub.Tests.Persistence;

/// <summary>Characterizes mock exam creation on a relational database.</summary>
public sealed class MockExamCreationTests
{
    private static readonly DateTime Now = new(2026, 10, 18, 12, 0, 0, DateTimeKind.Utc);
    private const string UserId = "user-1";

    private static readonly ExamSubjectId MathSubjectId = ExamSubjectId.New();
    private static readonly ExamTopicId MathNumbersTopicId = ExamTopicId.New();
    private static readonly ExamTopicId MathOtherTopicId = ExamTopicId.New();
    private static readonly ExamSubjectId TurkishSubjectId = ExamSubjectId.New();
    private static readonly ExamTopicId TurkishParagraphTopicId = ExamTopicId.New();

    [Fact]
    public async Task CreateMockExamResolvesEachResultsSubjectAndTopic()
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        await SeedSubjectsAsync(database);

        await using var context = database.CreateExamsContext();
        var handler = new CreateMockExamCommandHandler(new SqlExamRepository(context), new SqlMockExamRepository(context), new ExamsUnitOfWork(context), new FixedTimeProvider(Now), new InlineValidator<CreateMockExamInput>());
        var exam = await handler.HandleAsync(new CreateMockExamCommand(UserId, CreateMockExamRequest((MathSubjectId.Value, MathNumbersTopicId.Value), (TurkishSubjectId.Value, null), (MathSubjectId.Value, null))));

        Assert.Equal(["Matematik", "Türkçe", "Matematik"], exam.Results.Select(result => result.SubjectName));
        Assert.Equal(["Sayılar", null, null], exam.Results.Select(result => result.TopicName));
        Assert.Equal(1, await context.MockExams.CountAsync());
    }

    [Fact]
    public async Task CreateMockExamQueryCountDoesNotGrowWithResults()
    {
        var oneResult = await CountMockExamQueriesAsync((MathSubjectId.Value, null));
        var fourResults = await CountMockExamQueriesAsync((MathSubjectId.Value, MathNumbersTopicId.Value), (TurkishSubjectId.Value, null), (MathSubjectId.Value, null), (TurkishSubjectId.Value, TurkishParagraphTopicId.Value));

        Assert.Equal(oneResult, fourResults);
    }

    private static async Task<int> CountMockExamQueriesAsync(params (Guid SubjectId, Guid? TopicId)[] results)
    {
        await using var database = await SqliteTestDatabase.CreateAsync();
        await SeedSubjectsAsync(database);
        await using var context = database.CreateExamsContext();
        var handler = new CreateMockExamCommandHandler(new SqlExamRepository(context), new SqlMockExamRepository(context), new ExamsUnitOfWork(context), new FixedTimeProvider(Now), new InlineValidator<CreateMockExamInput>());
        database.ResetQueryCount();
        await handler.HandleAsync(new CreateMockExamCommand(UserId, CreateMockExamRequest(results)));
        return database.QueryCount;
    }

    internal static async Task SeedSubjectsAsync(SqliteTestDatabase database)
    {
        await using var seed = database.CreateExamsContext();
        var math = ExamSubject.Create(MathSubjectId, PersonalHub.Modules.Exams.Domain.ExamType.Tyt, "Matematik", "calc");
        math.AddTopic(MathNumbersTopicId, "Sayılar", 1);
        math.AddTopic(MathOtherTopicId, "Başkasının konusu", 2, ownerUserId: "someone-else");
        var turkish = ExamSubject.Create(TurkishSubjectId, PersonalHub.Modules.Exams.Domain.ExamType.Tyt, "Türkçe", "book");
        turkish.AddTopic(TurkishParagraphTopicId, "Paragraf", 1);
        seed.ExamSubjects.AddRange(math, turkish);
        await seed.SaveChangesAsync();
    }

    internal static CreateMockExamInput CreateMockExamRequest(params (Guid SubjectId, Guid? TopicId)[] results) =>
        new(PersonalHub.Modules.Exams.Contracts.ExamType.Tyt, PersonalHub.Modules.Exams.Contracts.MockExamScope.Subject, "TYT Deneme 1", Now, 135, null, null, null,
            results.Select(result => new MockExamResultInput(result.SubjectId, "Subject", result.TopicId, null, 20, 5, 5, 40, null)).ToList());
}
