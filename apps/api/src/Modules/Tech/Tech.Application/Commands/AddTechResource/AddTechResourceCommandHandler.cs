using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechResource;

public sealed class AddTechResourceCommandHandler(
    ITechRepository techRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(
        AddTechResourceCommand command,
        CancellationToken cancellationToken = default)
    {
        var topic = await techRepository.GetTopicWithResourcesAsync(command.TopicId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.TopicNotFound);

        var resource = TechResource.Create(
            Guid.CreateVersion7(),
            command.TopicId,
            command.Title,
            command.Url,
            command.Type,
            timeProvider.GetUtcNow().UtcDateTime);

        topic.AddResource(resource);
        techRepository.AddResource(resource);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
