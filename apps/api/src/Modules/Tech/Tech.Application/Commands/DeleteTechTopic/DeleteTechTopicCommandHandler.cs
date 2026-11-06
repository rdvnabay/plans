using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;

public sealed class DeleteTechTopicCommandHandler : ICommandHandler<DeleteTechTopicCommand>
{
    private readonly ITechCurriculumRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteTechTopicCommandHandler(
        ITechCurriculumRepository repository,
        IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task HandleAsync(DeleteTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var phase = await _repository.GetByIdAsync(command.PhaseId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.PhaseNotFound);

        if (!phase.Topics.Any(topic => topic.Id == command.TopicId))
            throw new UseCaseException(TechErrors.TopicNotFound);

        phase.RemoveTopic(command.TopicId);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
