namespace PersonalHub.Modules.Tech.Application.Contracts;

public record TechPortfolioProjectDto(
    Guid Id,
    string Title,
    string Description,
    string RepoUrl,
    string? LiveUrl,
    List<string> TechStack,
    DateTime CreatedAt
);
