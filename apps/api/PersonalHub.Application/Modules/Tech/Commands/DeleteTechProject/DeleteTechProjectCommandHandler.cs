using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Tech.Abstractions;

namespace PersonalHub.Application.Modules.Tech.Commands.DeleteTechProject;

public sealed class DeleteTechProjectCommandHandler(ITechRepository techRepository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteTechProjectCommand command, CancellationToken cancellationToken = default)
    {
        var existing = await techRepository.GetProjectAsync(command.UserId, command.ProjectId, cancellationToken);
        if (existing is null)
            throw new KeyNotFoundException($"Tech project not found: {command.ProjectId}");

        techRepository.RemoveProject(existing);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
