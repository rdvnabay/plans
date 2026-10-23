using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Application.Modules.Exams.Contracts;
using PersonalHub.Application.Modules.Exams.Mapping;
using PersonalHub.Domain.Exams;
using PersonalHub.Domain.Exceptions;

namespace PersonalHub.Application.Modules.Exams.Commands.CreateMockExam;

public sealed class CreateMockExamCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork, TimeProvider timeProvider)
{
    public async Task<MockExamDto> HandleAsync(CreateMockExamCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        var subjects = await repository.GetSubjectsByIdsAsync(
            request.Results.Select(result => result.SubjectId).Distinct(StringComparer.Ordinal).ToList(), userId, cancellationToken);
        var results = new List<MockExamResult>();
        foreach (var result in request.Results)
        {
            var subject = subjects.GetValueOrDefault(result.SubjectId)
                ?? throw new KeyNotFoundException($"Ders bulunamadı: {result.SubjectId}");
            if (subject.ExamType != request.ExamType)
                throw new DomainRuleViolationException("Deneme dersi seçilen sınav türüne ait değil.");

            var topicName = result.TopicName;
            if (!string.IsNullOrWhiteSpace(result.TopicId))
            {
                // Only shared topics and the caller's own personal topics are selectable.
                var topic = subject.Topics.FirstOrDefault(item => item.Id == result.TopicId
                        && (item.OwnerUserId is null || item.OwnerUserId == userId))
                    ?? throw new KeyNotFoundException($"Konu bu derse ait değil: {result.TopicId}");
                topicName = topic.Name;
            }
            results.Add(MockExamResult.Create(subject.Id, subject.Name, result.TopicId, topicName,
                result.CorrectCount, result.IncorrectCount, result.EmptyCount, result.DurationMinutes, result.Notes,
                request.ExamType));
        }
        var exam = MockExam.Create(userId, request.ExamType, request.Scope, request.Title, request.TakenAt,
            request.DurationMinutes, request.Notes, request.StudyNotes, request.ReviewTopics, results, timeProvider.GetUtcNow().UtcDateTime);
        repository.AddMockExam(exam);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return MockExamDtoFactory.From(exam);
    }
}
