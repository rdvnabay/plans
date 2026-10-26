namespace PersonalHub.Modules.Tech.Api.Contracts;

public record CreatePortfolioProjectRequest(
    string Title,
    string Description,
    string RepoUrl,
    string? LiveUrl,
    List<string> TechStack
);
