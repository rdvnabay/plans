using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Tech.Abstractions;

namespace PersonalHub.Application.Modules.Tech.Commands.DeleteTechTopic;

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
