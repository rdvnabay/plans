using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;

internal sealed class UpdateTechTopicCommandHandler(
    ITechCurriculumRepository repository,
    ITechUnitOfWork unitOfWork) : ICommandHandler<UpdateTechTopicCommand, TechTopicDto>
{
    public async Task<TechTopicDto> HandleAsync(UpdateTechTopicCommand command, CancellationToken cancellationToken = default)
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

        return new TechTopicDto(
            topic.Id.Value,
            topic.PhaseId.Value,
            topic.Title,
            topic.Tag,
            TechTopicStatus.Planned,
            0,
            0,
            topic.Resources.Select(r => new TechResourceDto(r.Id.Value, r.TopicId.Value, r.Title, r.Url, r.Type, false)).ToList());
    }
}
