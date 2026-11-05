using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;

public sealed class UpdateExamTopicCommandHandler
{
    private readonly IExamCurriculumRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IValidator<UpdateExamTopicCommand> _validator;

    internal UpdateExamTopicCommandHandler(
        IExamCurriculumRepository repository,
        IUnitOfWork unitOfWork,
        IValidator<UpdateExamTopicCommand> validator)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _validator = validator;
    }

    public async Task<ExamTopicResponse> HandleAsync(
        UpdateExamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var subject = await _repository.GetTrackedAsync(
            command.SubjectId,
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        var existingTopic = subject.Topics.FirstOrDefault(topic => topic.Id == command.TopicId)
            ?? throw new UseCaseException(ExamsErrors.TopicNotFound);

        if (existingTopic.OwnerUserId != command.UserId && !command.CanManageSharedTopics)
            throw new UseCaseException(CommonErrors.Forbidden);

        var topic = subject.ReviseTopic(command.TopicId, command.Name, command.Order);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return ExamMappings.ToDto(topic);
    }
}
