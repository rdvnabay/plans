using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;

internal sealed class DeleteTechTopicCommandHandler(
    ITechCurriculumRepository repository,
    ITechUnitOfWork unitOfWork) : ICommandHandler<DeleteTechTopicCommand>
{
    public async Task HandleAsync(DeleteTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var phase = await repository.GetByIdAsync(command.PhaseId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.PhaseNotFound);

        if (!phase.Topics.Any(topic => topic.Id == command.TopicId))
            throw new UseCaseException(TechErrors.TopicNotFound);

        phase.RemoveTopic(command.TopicId);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
