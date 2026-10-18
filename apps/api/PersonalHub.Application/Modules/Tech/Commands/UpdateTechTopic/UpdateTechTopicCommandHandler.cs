using PersonalHub.Application.Modules.Tech.Abstractions;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Commands.UpdateTechTopic;

public sealed class UpdateTechTopicCommandHandler(ITechRepository _techRepository)
{
    public async Task<TechTopic> HandleAsync(UpdateTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, phaseId, topicId, title, tag, order) = (command.UserId, command.PhaseId, command.TopicId, command.Title, command.Tag, command.Order);
        var topic = new TechTopic
        {
            Id = topicId,
            PhaseId = phaseId,
            Title = title,
            Tag = tag,
            Order = order
        };

        await _techRepository.UpdateTopicAsync(userId, phaseId, topic, cancellationToken);
        return topic;
    }
}
