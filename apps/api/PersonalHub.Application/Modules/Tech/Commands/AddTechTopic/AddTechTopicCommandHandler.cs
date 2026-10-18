using PersonalHub.Application.Modules.Tech.Abstractions;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Commands.AddTechTopic;

public sealed class AddTechTopicCommandHandler(ITechRepository _techRepository)
{
    public async Task<TechTopic> HandleAsync(AddTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, phaseId, title, tag, order) = (command.UserId, command.PhaseId, command.Title, command.Tag, command.Order);
        var topic = new TechTopic
        {
            Id = $"topic_{Guid.NewGuid().ToString("N")[..8]}",
            PhaseId = phaseId,
            Title = title,
            Tag = tag,
            Order = order,
            Resources = new()
        };

        await _techRepository.AddTopicAsync(userId, phaseId, topic, cancellationToken);
        return topic;
    }
}
