using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;

internal sealed class AddTechTopicCommandHandler(
    ITechCurriculumRepository repository,
    ITechUnitOfWork unitOfWork) : ICommandHandler<AddTechTopicCommand, TechTopic>
{
    public async Task<TechTopic> HandleAsync(AddTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var phase = await repository.GetByIdAsync(command.PhaseId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.PhaseNotFound);

        var topic = TechTopic.Create(
            $"topic_{Guid.CreateVersion7():N}"[..14],
            command.PhaseId,
            command.Title,
            command.Tag,
            command.Order);

        phase.AddTopic(topic);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return topic;
    }
}
