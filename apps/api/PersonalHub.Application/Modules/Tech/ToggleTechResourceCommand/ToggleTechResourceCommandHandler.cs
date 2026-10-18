using PersonalHub.Application.Modules.Tech;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Tech.ToggleTechResourceCommand;

public sealed class ToggleTechResourceCommandHandler(ITechRepository _techRepository)
{
    public async Task HandleAsync(string userId, Guid resourceId, CancellationToken cancellationToken = default)
    {
        await _techRepository.ToggleResourceAsync(userId, resourceId, cancellationToken);
    }
}
