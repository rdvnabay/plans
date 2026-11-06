using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;

internal sealed class UpdateTechTopicCommandHandler(
    ITechCurriculumRepository repository,
    ITechUnitOfWork unitOfWork) : ICommandHandler<UpdateTechTopicCommand, TechTopic>
{
    public async Task<TechTopic> HandleAsync(UpdateTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var phase = await repository.GetByIdAsync(command.PhaseId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.PhaseNotFound);

        if (!phase.Topics.Any(topic => topic.Id == command.TopicId))
            throw new UseCaseException(TechErrors.TopicNotFound);

        var topic = phase.ReviseTopic(
            command.TopicId,
            command.Title,
            command.Tag,
            command.Order);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return topic;
    }
}
