using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.Entities;
using PersonalHub.Application.Modules.Tech;

namespace PersonalHub.Application.Modules.Tech.AddTechProjectCommand;

public sealed class AddTechProjectCommandHandler(ITechRepository _techRepository)
{
    public async Task<TechPortfolioProjectDto> HandleAsync(string userId, CreatePortfolioProjectRequest request, CancellationToken cancellationToken = default)
    {
        var proj = new TechPortfolioProject
        {
            UserId = userId,
            Title = request.Title,
            Description = request.Description,
            RepoUrl = request.RepoUrl,
            LiveUrl = request.LiveUrl,
            TechStack = request.TechStack
        };

        await _techRepository.AddProjectAsync(proj, cancellationToken);

        return new TechPortfolioProjectDto(
            proj.Id,
            proj.Title,
            proj.Description,
            proj.RepoUrl,
            proj.LiveUrl,
            proj.TechStack,
            proj.CreatedAt
        );
    }
}
