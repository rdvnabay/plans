using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.Entities;
using PersonalHub.Application.Modules.Tech;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Tech.AddTechTopicCommand;

public sealed class AddTechTopicCommandHandler(ITechRepository _techRepository)
{
    public async Task<TechTopic> HandleAsync(string userId, string phaseId, string title, string tag, int order, CancellationToken cancellationToken = default)
    {
        var topic = new TechTopic
        {
            Id = $"topic_{Guid.NewGuid().ToString("N")[..8]}",
            PhaseId = phaseId,
            Title = title,
            Tag = tag,
            Status = TechTopicStatus.Planned,
            Order = order,
            Resources = new()
        };

        await _techRepository.AddTopicAsync(userId, phaseId, topic, cancellationToken);
        return topic;
    }
}
