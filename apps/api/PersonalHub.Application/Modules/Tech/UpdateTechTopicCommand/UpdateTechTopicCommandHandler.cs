using PersonalHub.Application.Modules.Tech;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Tech.UpdateTechTopicCommand;

public sealed class UpdateTechTopicCommandHandler(ITechRepository _techRepository)
{
    public async Task<TechTopic> HandleAsync(string userId, string phaseId, string topicId, string title, string tag, int order, CancellationToken cancellationToken = default)
    {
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
