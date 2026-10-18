using PersonalHub.Application.Modules.Tech.Abstractions;

namespace PersonalHub.Application.Modules.Tech.Commands.ToggleTechResource;

public sealed class ToggleTechResourceCommandHandler(ITechRepository _techRepository)
{
    public async Task HandleAsync(ToggleTechResourceCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, resourceId) = (command.UserId, command.ResourceId);
        await _techRepository.ToggleResourceAsync(userId, resourceId, cancellationToken);
    }
}
