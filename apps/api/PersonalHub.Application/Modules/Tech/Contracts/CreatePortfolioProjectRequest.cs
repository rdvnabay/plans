namespace PersonalHub.Application.Modules.Tech.Contracts;

public record CreatePortfolioProjectRequest(
    string Title,
    string Description,
    string RepoUrl,
    string? LiveUrl,
    List<string> TechStack
);
