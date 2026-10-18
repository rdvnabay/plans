using PersonalHub.Application.Modules.Tech.Contracts;

namespace PersonalHub.Application.Modules.Tech.Commands.AddTechProject;

public sealed record AddTechProjectCommand(string UserId, CreatePortfolioProjectRequest Request);
