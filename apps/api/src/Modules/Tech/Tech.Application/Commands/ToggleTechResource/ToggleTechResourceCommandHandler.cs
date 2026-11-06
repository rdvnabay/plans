using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.ToggleTechResource;

internal sealed class ToggleTechResourceCommandHandler(
    ITechRepository techRepository,
    ITechUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<ToggleTechResourceCommand>
{
    public async Task HandleAsync(ToggleTechResourceCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, resourceId) = (command.UserId, command.ResourceId);

        if (!await techRepository.ResourceExistsAsync(resourceId, cancellationToken))
            throw new UseCaseException(TechErrors.ResourceNotFound);

        var progress = await techRepository.GetResourceProgressAsync(userId, resourceId, cancellationToken);
        var now = timeProvider.GetUtcNow().UtcDateTime;

        if (progress is null)
        {
            progress = TechResourceProgress.Create(
                Guid.CreateVersion7(),
                userId,
                resourceId,
                now);

            techRepository.AddResourceProgress(progress);
        }
        else
        {
            progress.Toggle(now);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
