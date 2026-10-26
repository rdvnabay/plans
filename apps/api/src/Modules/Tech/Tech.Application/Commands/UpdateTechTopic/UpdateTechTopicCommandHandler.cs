using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;

public sealed class UpdateTechTopicCommandHandler(ITechRepository techRepository, IUnitOfWork unitOfWork)
{
    public async Task<TechTopic> HandleAsync(UpdateTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var (phaseId, topicId, title, tag, order) = (command.PhaseId, command.TopicId, command.Title, command.Tag, command.Order);
        var phase = await techRepository.GetPhaseWithTopicsAsync(phaseId, cancellationToken)
            ?? throw new KeyNotFoundException($"Phase not found: {phaseId}");

        var topic = phase.ReviseTopic(topicId, title, tag, order);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return topic;
    }
}
