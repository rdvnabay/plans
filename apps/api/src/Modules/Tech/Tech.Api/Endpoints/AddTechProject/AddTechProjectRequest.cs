namespace PersonalHub.Modules.Tech.Api.Endpoints.AddTechProject;

public sealed record AddTechProjectRequest(
    string Title,
    string Description,
    string RepoUrl,
    string? LiveUrl,
    List<string> TechStack);