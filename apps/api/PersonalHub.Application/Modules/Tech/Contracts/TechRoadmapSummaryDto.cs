namespace PersonalHub.Application.Modules.Tech.Contracts;

public record TechRoadmapSummaryDto(
    int TotalMinutes,
    int TotalTopicsCount,
    int CompletedTopicsCount,
    double OverallRoadmapProgress,
    List<TechPhaseDto> Phases,
    List<TechPortfolioProjectDto> PortfolioProjects
);
