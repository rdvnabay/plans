using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;

internal sealed class AddTechTopicCommandHandler(
    ITechCurriculumRepository repository,
    ITechUnitOfWork unitOfWork) : ICommandHandler<AddTechTopicCommand, TechTopicDto>
{
    public async Task<TechTopicDto> HandleAsync(AddTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var phase = await repository.GetByIdAsync(command.PhaseId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.PhaseNotFound);

        var topic = TechTopic.Create(
            TechTopicId.New(),
            command.PhaseId,
            command.Title,
            command.Tag,
            command.Order);

        phase.AddTopic(topic);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new TechTopicDto(
            topic.Id.Value,
            topic.PhaseId.Value,
            topic.Title,
            topic.Tag,
            TechTopicStatus.Planned,
            0,
            0,
            []);
    }
}
