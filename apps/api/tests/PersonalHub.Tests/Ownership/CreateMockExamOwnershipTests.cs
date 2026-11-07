using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Validation;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Tests.Ownership;

public sealed class CreateMockExamOwnershipTests
{
    private static readonly DateTime TakenAt = new(2026, 10, 1, 9, 0, 0, DateTimeKind.Utc);
    private static readonly IExamsUnitOfWork UnitOfWork = new NoOpUnitOfWork();
    private static readonly ExamSubjectId MathSubjectId = ExamSubjectId.New();
    private static readonly ExamTopicId SharedTopicId = ExamTopicId.New();
    private static readonly ExamTopicId OwnerTopicId = ExamTopicId.New();

    [Fact]
    public async Task HandleAsyncRejectsAnotherUsersPersonalTopic()
    {
        var repository = new SingleSubjectExamRepository(CreateSubjectWithTopics());
        var handler = new CreateMockExamCommandHandler(repository, repository, UnitOfWork, TimeProvider.System, new CreateMockExamInputValidator(TimeProvider.System));

        var exception = await Assert.ThrowsAsync<UseCaseException>(() =>
            handler.HandleAsync(new CreateMockExamCommand("intruder", CreateRequest(OwnerTopicId.Value))));

        Assert.Equal("Exams.Topic.NotFound", exception.Error.Code);
        Assert.Null(repository.AddedExam);
    }

    [Fact]
    public async Task HandleAsyncAcceptsOwnPersonalTopicAndSharedTopic()
    {
        var repository = new SingleSubjectExamRepository(CreateSubjectWithTopics());
        var handler = new CreateMockExamCommandHandler(repository, repository, UnitOfWork, TimeProvider.System, new CreateMockExamInputValidator(TimeProvider.System));

        var ownTopicExam = await handler.HandleAsync(new CreateMockExamCommand("owner", CreateRequest(OwnerTopicId.Value)));
        var sharedTopicExam = await handler.HandleAsync(new CreateMockExamCommand("intruder", CreateRequest(SharedTopicId.Value)));

        Assert.Equal("Kişisel konu", Assert.Single(ownTopicExam.Results).TopicName);
        Assert.Equal("Ortak konu", Assert.Single(sharedTopicExam.Results).TopicName);
    }

    private static ExamSubject CreateSubjectWithTopics()
    {
        var subject = ExamSubject.Create(MathSubjectId, PersonalHub.Modules.Exams.Domain.ExamType.Tyt, "Matematik", "calc");
        subject.AddTopic(SharedTopicId, "Ortak konu", 1);
        subject.AddTopic(OwnerTopicId, "Kişisel konu", 2, ownerUserId: "owner");
        return subject;
    }

    private static CreateMockExamInput CreateRequest(Guid topicId) =>
        new(PersonalHub.Modules.Exams.Contracts.ExamType.Tyt, PersonalHub.Modules.Exams.Contracts.MockExamScope.Topic, "Deneme", TakenAt, 40, null, null, null,
            [new MockExamResultInput(MathSubjectId.Value, "Matematik", topicId, null, 10, 2, 3, 40, null)]);

    private sealed class SingleSubjectExamRepository(ExamSubject subject) : IExamRepository, IMockExamRepository
    {
        public MockExam? AddedExam { get; private set; }

        // Returns every topic unfiltered so the handler's own ownership check is what the tests exercise.
        public Task<IReadOnlyDictionary<ExamSubjectId, ExamSubject>> GetSubjectsByIdsAsync(IReadOnlyCollection<ExamSubjectId> subjectIds, string userId, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyDictionary<ExamSubjectId, ExamSubject>>(subjectIds.Contains(subject.Id)
                ? new Dictionary<ExamSubjectId, ExamSubject> { [subject.Id] = subject }
                : new Dictionary<ExamSubjectId, ExamSubject>());

        public void Add(MockExam mockExam) => AddedExam = mockExam;

        public Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(PersonalHub.Modules.Exams.Domain.ExamType examType, string userId, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task<IReadOnlyDictionary<ExamTopicId, PersonalHub.Modules.Exams.Domain.ExamType>> GetExamTypesAsync(IReadOnlyCollection<ExamTopicId> topicIds, string userId, CancellationToken cancellationToken = default) => Task.FromResult<IReadOnlyDictionary<ExamTopicId, PersonalHub.Modules.Exams.Domain.ExamType>>(new Dictionary<ExamTopicId, PersonalHub.Modules.Exams.Domain.ExamType>());
        public Task<IReadOnlyList<MockExam>> GetMockExamsAsync(string userId, PersonalHub.Modules.Exams.Domain.ExamType examType, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task<MockExam?> GetMockExamAsync(string userId, Guid id, CancellationToken cancellationToken = default) => throw new NotSupportedException();
    }

    private sealed class NoOpUnitOfWork : IExamsUnitOfWork
    {
        public Task SaveChangesAsync(CancellationToken cancellationToken = default) => Task.CompletedTask;
    }
}
