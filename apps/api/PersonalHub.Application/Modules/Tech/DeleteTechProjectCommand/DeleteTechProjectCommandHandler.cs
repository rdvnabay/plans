using PersonalHub.Application.Modules.Tech;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Tech.DeleteTechProjectCommand;

public sealed class DeleteTechProjectCommandHandler(ITechRepository _techRepository)
{
    public async Task HandleAsync(string userId, Guid projectId, CancellationToken cancellationToken = default)
    {
        await _techRepository.DeleteProjectAsync(userId, projectId, cancellationToken);
    }
}
