using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechResource;

internal sealed class AddTechResourceCommandHandler(
    ITechCurriculumRepository repository,
    ITechUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<AddTechResourceCommand>
{
    public async Task HandleAsync(
        AddTechResourceCommand command,
        CancellationToken cancellationToken = default)
    {
        var phase = await repository.GetByTopicIdAsync(command.TopicId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.TopicNotFound);

        var resource = TechResource.Create(
            Guid.CreateVersion7(),
            command.TopicId,
            command.Title,
            command.Url,
            command.Type,
            timeProvider.GetUtcNow().UtcDateTime);

        phase.AddResource(command.TopicId, resource);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
