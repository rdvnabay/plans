using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechProject;

public sealed class AddTechProjectCommandHandler(ITechRepository techRepository, IUnitOfWork unitOfWork)
{
    public async Task<TechPortfolioProjectDto> HandleAsync(AddTechProjectCommand command, CancellationToken cancellationToken = default)
    {
        var proj = new TechPortfolioProject
        {
            UserId = command.UserId,
            Title = command.Title,
            Description = command.Description,
            RepoUrl = command.RepoUrl,
            LiveUrl = command.LiveUrl,
            TechStack = command.TechStack
        };

        techRepository.AddProject(proj);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new TechPortfolioProjectDto(
            proj.Id,
            proj.Title,
            proj.Description,
            proj.RepoUrl,
            proj.LiveUrl,
            proj.TechStack,
            proj.CreatedAt);
    }
}
