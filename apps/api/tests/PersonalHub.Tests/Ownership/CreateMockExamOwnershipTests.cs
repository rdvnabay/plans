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

    [Fact]
    public async Task HandleAsyncRejectsAnotherUsersPersonalTopic()
    {
        var repository = new SingleSubjectExamRepository(CreateSubjectWithTopics());
        var handler = new CreateMockExamCommandHandler(repository, repository, UnitOfWork, TimeProvider.System, new CreateMockExamInputValidator(TimeProvider.System));

        var exception = await Assert.ThrowsAsync<UseCaseException>(() =>
            handler.HandleAsync(new CreateMockExamCommand("intruder", CreateRequest("owner_topic"))));

        Assert.Equal("Exams.Topic.NotFound", exception.Error.Code);
        Assert.Null(repository.AddedExam);
    }

    [Fact]
    public async Task HandleAsyncAcceptsOwnPersonalTopicAndSharedTopic()
    {
        var repository = new SingleSubjectExamRepository(CreateSubjectWithTopics());
        var handler = new CreateMockExamCommandHandler(repository, repository, UnitOfWork, TimeProvider.System, new CreateMockExamInputValidator(TimeProvider.System));

        var ownTopicExam = await handler.HandleAsync(new CreateMockExamCommand("owner", CreateRequest("owner_topic")));
        var sharedTopicExam = await handler.HandleAsync(new CreateMockExamCommand("intruder", CreateRequest("shared_topic")));

        Assert.Equal("Kişisel konu", Assert.Single(ownTopicExam.Results).TopicName);
        Assert.Equal("Ortak konu", Assert.Single(sharedTopicExam.Results).TopicName);
    }

    private static ExamSubject CreateSubjectWithTopics()
    {
        var subject = ExamSubject.Create("tyt_math", PersonalHub.Modules.Exams.Domain.ExamType.Tyt, "Matematik", "calc");
        subject.AddTopic("shared_topic", "Ortak konu", 1);
        subject.AddTopic("owner_topic", "Kişisel konu", 2, ownerUserId: "owner");
        return subject;
    }

    private static CreateMockExamInput CreateRequest(string topicId) =>
        new(PersonalHub.Modules.Exams.Contracts.ExamType.Tyt, PersonalHub.Modules.Exams.Contracts.MockExamScope.Topic, "Deneme", TakenAt, 40, null, null, null,
            [new MockExamResultInput("tyt_math", "Matematik", topicId, null, 10, 2, 3, 40, null)]);

    private sealed class SingleSubjectExamRepository(ExamSubject subject) : IExamRepository, IMockExamRepository
    {
        public MockExam? AddedExam { get; private set; }

        // Returns every topic unfiltered so the handler's own ownership check is what the tests exercise.
        public Task<IReadOnlyDictionary<string, ExamSubject>> GetSubjectsByIdsAsync(IReadOnlyCollection<string> subjectIds, string userId, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyDictionary<string, ExamSubject>>(subjectIds.Contains(subject.Id)
                ? new Dictionary<string, ExamSubject> { [subject.Id] = subject }
                : new Dictionary<string, ExamSubject>());

        public void Add(MockExam mockExam) => AddedExam = mockExam;

        public Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(PersonalHub.Modules.Exams.Domain.ExamType examType, string userId, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task<IReadOnlyDictionary<string, PersonalHub.Modules.Exams.Domain.ExamType>> GetExamTypesAsync(IReadOnlyCollection<string> topicIds, string userId, CancellationToken cancellationToken = default) => Task.FromResult<IReadOnlyDictionary<string, PersonalHub.Modules.Exams.Domain.ExamType>>(new Dictionary<string, PersonalHub.Modules.Exams.Domain.ExamType>());
        public Task<IReadOnlyList<MockExam>> GetMockExamsAsync(string userId, PersonalHub.Modules.Exams.Domain.ExamType examType, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task<MockExam?> GetMockExamAsync(string userId, Guid id, CancellationToken cancellationToken = default) => throw new NotSupportedException();
    }

    private sealed class NoOpUnitOfWork : IExamsUnitOfWork
    {
        public Task SaveChangesAsync(CancellationToken cancellationToken = default) => Task.CompletedTask;
    }
}
