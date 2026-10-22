using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Tech.Abstractions;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Commands.AddTechProject;

public sealed class AddTechProjectCommandHandler(ITechRepository techRepository, IUnitOfWork unitOfWork)
{
    public async Task<TechPortfolioProjectDto> HandleAsync(AddTechProjectCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        var proj = new TechPortfolioProject
        {
            UserId = userId,
            Title = request.Title,
            Description = request.Description,
            RepoUrl = request.RepoUrl,
            LiveUrl = request.LiveUrl,
            TechStack = request.TechStack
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
