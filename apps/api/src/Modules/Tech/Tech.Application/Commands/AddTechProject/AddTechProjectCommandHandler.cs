using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechProject;

public sealed class AddTechProjectCommandHandler(ITechRepository techRepository, IUnitOfWork unitOfWork)
{
    public async Task<TechPortfolioProjectDto> HandleAsync(AddTechProjectCommand command, CancellationToken cancellationToken = default)
    {
        var project = TechPortfolioProject.Create(
            Guid.NewGuid(),
            command.UserId,
            command.Title,
            command.Description,
            command.RepoUrl,
            command.LiveUrl,
            command.TechStack,
            DateTime.UtcNow);

        techRepository.AddProject(project);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new TechPortfolioProjectDto(
            project.Id,
            project.Title,
            project.Description,
            project.RepoUrl,
            project.LiveUrl,
            project.TechStack,
            project.CreatedAt);
    }
}
