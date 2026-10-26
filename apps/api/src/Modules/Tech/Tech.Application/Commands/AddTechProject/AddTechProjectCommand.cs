namespace PersonalHub.Modules.Tech.Application.Commands.AddTechProject;

public sealed record AddTechProjectCommand(
    string UserId,
    string Title,
    string Description,
    string RepoUrl,
    string? LiveUrl,
    List<string> TechStack);
