using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;

public sealed class AddTechTopicCommandHandler(ITechRepository techRepository, IUnitOfWork unitOfWork)
{
    public async Task<TechTopic> HandleAsync(AddTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var (phaseId, title, tag, order) = (command.PhaseId, command.Title, command.Tag, command.Order);
        var phase = await techRepository.GetPhaseWithTopicsAsync(phaseId, cancellationToken)
            ?? throw new KeyNotFoundException($"Phase not found: {phaseId}");

        var topic = new TechTopic
        {
            Id = $"topic_{Guid.NewGuid().ToString("N")[..8]}",
            PhaseId = phaseId,
            Title = title,
            Tag = tag,
            Order = order,
            Resources = new()
        };

        phase.AddTopic(topic);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return topic;
    }
}
