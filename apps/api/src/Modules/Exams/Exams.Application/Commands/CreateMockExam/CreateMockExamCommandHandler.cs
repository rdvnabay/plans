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

internal sealed class CreateMockExamCommandHandler : ICommandHandler<CreateMockExamCommand, MockExamDto>
{
    private readonly IExamRepository _queryRepository;
    private readonly IMockExamRepository _writeRepository;
    private readonly IExamsUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    public CreateMockExamCommandHandler(
        IExamRepository queryRepository,
        IMockExamRepository writeRepository,
        IExamsUnitOfWork unitOfWork,
        TimeProvider timeProvider)
    {
        _queryRepository = queryRepository;
        _writeRepository = writeRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    internal CreateMockExamCommandHandler(
        IExamRepository queryRepository,
        IMockExamRepository writeRepository,
        IExamsUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IValidator<CreateMockExamInput>? _)
        : this(queryRepository, writeRepository, unitOfWork, timeProvider)
    {
    }

    public async Task<MockExamDto> HandleAsync(
        CreateMockExamCommand command,
        CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        var examType = ExamMappings.ToDomain(request.ExamType);
        var scope = ExamMappings.ToDomain(request.Scope);
        var subjects = await _queryRepository.GetSubjectsByIdsAsync(
            request.Results.Select(result => new ExamSubjectId(result.SubjectId)).Distinct().ToList(),
            userId,
            cancellationToken);

        var mockExamId = MockExamId.New();
        var results = new List<MockExamResult>();

        foreach (var result in request.Results)
        {
            var subjectId = new ExamSubjectId(result.SubjectId);
            var subject = subjects.GetValueOrDefault(subjectId)
                ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

            if (subject.ExamType != examType)
            {
                throw new DomainRuleViolationException("Deneme dersi seçilen sınav türüne ait değil.");
            }

            var topicName = result.TopicName;
            ExamTopicId? topicId = null;

            if (result.TopicId.HasValue && result.TopicId.Value != Guid.Empty)
            {
                topicId = new ExamTopicId(result.TopicId.Value);
                var topic = subject.Topics.FirstOrDefault(item =>
                        item.Id == topicId.Value
                        && (item.OwnerUserId is null || item.OwnerUserId == userId))
                    ?? throw new UseCaseException(ExamsErrors.TopicNotFound);

                topicName = topic.Name;
            }

            results.Add(MockExamResult.Create(
                MockExamResultId.New(),
                mockExamId,
                subject.Id,
                subject.Name,
                topicId,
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
