using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteTopic;

public sealed class DeleteExamTopicCommandHandler
{
    private readonly IExamCurriculumRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    internal DeleteExamTopicCommandHandler(
        IExamCurriculumRepository repository,
        IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task HandleAsync(
        DeleteExamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        var subject = await _repository.GetTrackedAsync(
            command.SubjectId,
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        var topic = subject.Topics.FirstOrDefault(item => item.Id == command.TopicId)
            ?? throw new UseCaseException(ExamsErrors.TopicNotFound);

        if (topic.OwnerUserId != command.UserId && !command.CanManageSharedTopics)
            throw new UseCaseException(CommonErrors.Forbidden);

        subject.RemoveTopic(command.TopicId);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
