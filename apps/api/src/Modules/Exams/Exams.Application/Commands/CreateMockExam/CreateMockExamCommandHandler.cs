using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;

public sealed class CreateMockExamCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork, TimeProvider timeProvider)
{
    public async Task<MockExamDto> HandleAsync(CreateMockExamCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        var examType = ExamMappings.ToDomain(request.ExamType);
        var scope = ExamMappings.ToDomain(request.Scope);
        var subjects = await repository.GetSubjectsByIdsAsync(
            request.Results.Select(result => result.SubjectId).Distinct(StringComparer.Ordinal).ToList(), userId, cancellationToken);

        var mockExamId = Guid.CreateVersion7();
        var results = new List<MockExamResult>();

        foreach (var result in request.Results)
        {
            var subject = subjects.GetValueOrDefault(result.SubjectId)
                ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

            if (subject.ExamType != examType)
                throw new DomainRuleViolationException("Deneme dersi seçilen sınav türüne ait değil.");

            var topicName = result.TopicName;
            if (!string.IsNullOrWhiteSpace(result.TopicId))
            {
                // Only shared topics and the caller's own personal topics are selectable.
                var topic = subject.Topics.FirstOrDefault(item => item.Id == result.TopicId
                        && (item.OwnerUserId is null || item.OwnerUserId == userId))
                    ?? throw new UseCaseException(ExamsErrors.TopicNotFound);
                topicName = topic.Name;
            }

            results.Add(MockExamResult.Create(
                Guid.CreateVersion7(),
                mockExamId,
                subject.Id,
                subject.Name,
                result.TopicId,
                topicName,
                result.CorrectCount,
                result.IncorrectCount,
                result.EmptyCount,
                result.DurationMinutes,
                result.Notes,
                examType));
        }

        var exam = MockExam.Create(
            mockExamId,
            userId,
            examType,
            scope,
            request.Title,
            request.TakenAt,
            request.DurationMinutes,
            request.Notes,
            request.StudyNotes,
            request.ReviewTopics,
            results,
            timeProvider.GetUtcNow().UtcDateTime);

        repository.AddMockExam(exam);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return MockExamDtoFactory.From(exam);
    }
}
