using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechProject;

public sealed record AddTechProjectCommand(
    string UserId,
    string Title,
    string Description,
    string RepoUrl,
    string? LiveUrl,
    List<string> TechStack) : ICommand<TechPortfolioProjectDto>;
