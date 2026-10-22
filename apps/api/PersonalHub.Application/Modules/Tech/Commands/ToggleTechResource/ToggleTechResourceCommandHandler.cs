using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Tech.Abstractions;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Commands.ToggleTechResource;

public sealed class ToggleTechResourceCommandHandler(
    ITechRepository techRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(ToggleTechResourceCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, resourceId) = (command.UserId, command.ResourceId);
        if (!await techRepository.ResourceExistsAsync(resourceId, cancellationToken))
            throw new KeyNotFoundException($"Resource not found: {resourceId}");

        var progress = await techRepository.GetResourceProgressAsync(userId, resourceId, cancellationToken);
        var now = timeProvider.GetUtcNow().UtcDateTime;
        if (progress is null)
        {
            progress = TechResourceProgress.Create(userId, resourceId, now);
            techRepository.AddResourceProgress(progress);
        }
        else
        {
            progress.Toggle(now);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
