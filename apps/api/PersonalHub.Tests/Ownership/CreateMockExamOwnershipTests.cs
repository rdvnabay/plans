using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Application.Modules.Exams.Commands.CreateMockExam;
using PersonalHub.Application.Modules.Exams.Contracts;
using PersonalHub.Domain.Exams;

namespace PersonalHub.Tests.Ownership;

public sealed class CreateMockExamOwnershipTests
{
    private static readonly DateTime TakenAt = new(2026, 10, 1, 9, 0, 0, DateTimeKind.Utc);

    [Fact]
    public async Task HandleAsyncRejectsAnotherUsersPersonalTopic()
    {
        var repository = new SingleSubjectExamRepository(CreateSubjectWithTopics());
        var handler = new CreateMockExamCommandHandler(repository, TimeProvider.System);

        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            handler.HandleAsync("intruder", CreateRequest("owner_topic")));
        Assert.Null(repository.AddedExam);
    }

    [Fact]
    public async Task HandleAsyncAcceptsOwnPersonalTopicAndSharedTopic()
    {
        var repository = new SingleSubjectExamRepository(CreateSubjectWithTopics());
        var handler = new CreateMockExamCommandHandler(repository, TimeProvider.System);

        var ownTopicExam = await handler.HandleAsync("owner", CreateRequest("owner_topic"));
        var sharedTopicExam = await handler.HandleAsync("intruder", CreateRequest("shared_topic"));

        Assert.Equal("Kişisel konu", Assert.Single(ownTopicExam.Results).TopicName);
        Assert.Equal("Ortak konu", Assert.Single(sharedTopicExam.Results).TopicName);
    }

    private static ExamSubject CreateSubjectWithTopics()
    {
        var subject = ExamSubject.Create("tyt_math", ExamType.Tyt, "Matematik", "calc");
        subject.AddTopic("shared_topic", "Ortak konu", 1);
        subject.AddTopic("owner_topic", "Kişisel konu", 2, ownerUserId: "owner");
        return subject;
    }

    private static CreateMockExamRequest CreateRequest(string topicId) =>
        new(ExamType.Tyt, MockExamScope.Topic, "Deneme", TakenAt, 40, null, null, null,
            [new MockExamResultInput("tyt_math", "Matematik", topicId, null, 10, 2, 3, 40, null)]);

    private sealed class SingleSubjectExamRepository(ExamSubject subject) : IExamRepository
    {
        public MockExam? AddedExam { get; private set; }

        public Task<ExamSubject?> GetSubjectByIdAsync(string subjectId, string userId, CancellationToken cancellationToken = default) =>
            Task.FromResult<ExamSubject?>(subjectId == subject.Id ? subject : null);

        // Returns every topic unfiltered so the handler's own ownership check is what the tests exercise.
        public Task<IReadOnlyDictionary<string, ExamSubject>> GetSubjectsByIdsAsync(IReadOnlyCollection<string> subjectIds, string userId, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyDictionary<string, ExamSubject>>(subjectIds.Contains(subject.Id)
                ? new Dictionary<string, ExamSubject> { [subject.Id] = subject }
                : new Dictionary<string, ExamSubject>());

        public Task AddMockExamAsync(MockExam exam, CancellationToken cancellationToken = default)
        {
            AddedExam = exam;
            return Task.CompletedTask;
        }

        public Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(ExamType examType, string userId, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task AddSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task UpdateSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task DeleteSubjectAsync(string subjectId, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task<IReadOnlyList<MockExam>> GetMockExamsAsync(string userId, ExamType examType, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task<MockExam?> GetMockExamAsync(string userId, Guid id, CancellationToken cancellationToken = default) => throw new NotSupportedException();
        public Task<ExamTopic> AddPersonalTopicAsync(string subjectId, string userId, string name, int order, CancellationToken cancellationToken = default) => throw new NotSupportedException();
    }
}
