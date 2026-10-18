using PersonalHub.Application.Modules.Tech.Abstractions;

namespace PersonalHub.Application.Modules.Tech.Commands.DeleteTechProject;

public sealed class DeleteTechProjectCommandHandler(ITechRepository _techRepository)
{
    public async Task HandleAsync(DeleteTechProjectCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, projectId) = (command.UserId, command.ProjectId);
        await _techRepository.DeleteProjectAsync(userId, projectId, cancellationToken);
    }
}
