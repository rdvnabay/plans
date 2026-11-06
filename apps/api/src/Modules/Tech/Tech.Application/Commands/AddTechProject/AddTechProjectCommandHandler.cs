using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechProject;

internal sealed class AddTechProjectCommandHandler(
    ITechRepository techRepository,
    ITechUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<AddTechProjectCommand, TechPortfolioProjectDto>
{
    public async Task<TechPortfolioProjectDto> HandleAsync(
        AddTechProjectCommand command,
        CancellationToken cancellationToken = default)
    {
        var project = TechPortfolioProject.Create(
            TechPortfolioProjectId.New(),
            command.UserId,
            command.Title,
            command.Description,
            command.RepoUrl,
            command.LiveUrl,
            command.TechStack,
            timeProvider.GetUtcNow().UtcDateTime);

        techRepository.AddProject(project);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new TechPortfolioProjectDto(
            project.Id.Value,
            project.Title,
            project.Description,
            project.RepoUrl,
            project.LiveUrl,
            project.TechStack.ToList(),
            project.CreatedAt);
    }
}
