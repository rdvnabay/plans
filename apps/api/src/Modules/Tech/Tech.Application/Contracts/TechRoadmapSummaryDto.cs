namespace PersonalHub.Modules.Tech.Application.Contracts;

public record TechRoadmapSummaryDto(
    int TotalMinutes,
    int TotalTopicsCount,
    int CompletedTopicsCount,
    double OverallRoadmapProgress,
    List<TechPhaseDto> Phases,
    List<TechPortfolioProjectDto> PortfolioProjects
);
