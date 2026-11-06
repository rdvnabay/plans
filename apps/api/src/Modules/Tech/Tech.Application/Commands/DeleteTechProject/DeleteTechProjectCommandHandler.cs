using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.DeleteTechProject;

internal sealed class DeleteTechProjectCommandHandler(
    ITechRepository techRepository,
    ITechUnitOfWork unitOfWork) : ICommandHandler<DeleteTechProjectCommand>
{
    public async Task HandleAsync(DeleteTechProjectCommand command, CancellationToken cancellationToken = default)
    {
        var existing = await techRepository.GetProjectAsync(command.UserId, new TechPortfolioProjectId(command.ProjectId), cancellationToken);
        if (existing is null)
            throw new UseCaseException(TechErrors.ProjectNotFound);

        techRepository.RemoveProject(existing);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
