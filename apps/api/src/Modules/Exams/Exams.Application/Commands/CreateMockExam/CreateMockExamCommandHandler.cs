using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;

public sealed class CreateMockExamCommandHandler
{
    private readonly IExamRepository _queryRepository;
    private readonly IMockExamRepository _writeRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;
    private readonly IValidator<CreateMockExamInput> _validator;

    internal CreateMockExamCommandHandler(
        IExamRepository queryRepository,
        IMockExamRepository writeRepository,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IValidator<CreateMockExamInput> validator)
    {
        _queryRepository = queryRepository;
        _writeRepository = writeRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _validator = validator;
    }

    public async Task<MockExamDto> HandleAsync(
        CreateMockExamCommand command,
        CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        await _validator.ValidateAndThrowAsync(request, cancellationToken).ConfigureAwait(false);
        var examType = ExamMappings.ToDomain(request.ExamType);
        var scope = ExamMappings.ToDomain(request.Scope);
        var subjects = await _queryRepository.GetSubjectsByIdsAsync(
            request.Results.Select(result => result.SubjectId).Distinct(StringComparer.Ordinal).ToList(),
            userId,
            cancellationToken);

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
                var topic = subject.Topics.FirstOrDefault(item =>
                        item.Id == result.TopicId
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
            _timeProvider.GetUtcNow().UtcDateTime);

        _writeRepository.Add(exam);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return MockExamDtoFactory.From(exam);
    }
}
