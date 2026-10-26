using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;

public sealed class DeleteTechTopicCommandHandler(ITechRepository techRepository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var (phaseId, topicId) = (command.PhaseId, command.TopicId);
        var phase = await techRepository.GetPhaseWithTopicsAsync(phaseId, cancellationToken)
            ?? throw new KeyNotFoundException($"Phase not found: {phaseId}");

        phase.RemoveTopic(topicId);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
