using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;

public sealed class UpdateTechTopicCommandHandler(ITechRepository techRepository, IUnitOfWork unitOfWork)
{
    public async Task<TechTopic> HandleAsync(UpdateTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var (phaseId, topicId, title, tag, order) = (command.PhaseId, command.TopicId, command.Title, command.Tag, command.Order);
        var phase = await techRepository.GetPhaseWithTopicsAsync(phaseId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.PhaseNotFound);

        if (!phase.Topics.Any(topic => topic.Id == topicId))
            throw new UseCaseException(TechErrors.TopicNotFound);

        var topic = phase.ReviseTopic(topicId, title, tag, order);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return topic;
    }
}
