using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Tech.Abstractions;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Commands.UpdateTechTopic;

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
