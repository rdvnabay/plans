using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Tech.Contracts;

public record CreateTechTopicRequest(string Title, string? Tag = "dev", int Order = 1);

public record UpdateTopicStatusRequest(
    string TopicId,
    TechTopicStatus Status
);

public record CreateTechResourceRequest(
    string TopicId,
    string Title,
    string Url,
    ResourceType Type
);

public record CreatePortfolioProjectRequest(
    string Title,
    string Description,
    string RepoUrl,
    string? LiveUrl,
    List<string> TechStack
);

public record RecordTechSessionRequest(
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes
);

public record TechResourceDto(
    Guid Id,
    string TopicId,
    string Title,
    string Url,
    ResourceType Type,
    bool IsCompleted
);

public record TechTopicDto(
    string Id,
    string PhaseId,
    string Title,
    string Tag,
    TechTopicStatus Status,
    int TotalMinutes,
    int SessionCount,
    List<TechResourceDto> Resources
);

public record TechPhaseDto(
    string Id,
    string PhaseNumber,
    string Title,
    string Subtitle,
    int TotalTopics,
    int CompletedTopics,
    double ProgressPercentage,
    List<TechTopicDto> Topics
);

public record TechPortfolioProjectDto(
    Guid Id,
    string Title,
    string Description,
    string RepoUrl,
    string? LiveUrl,
    List<string> TechStack,
    DateTime CreatedAt
);

public record TechRoadmapSummaryDto(
    int TotalMinutes,
    int TotalTopicsCount,
    int CompletedTopicsCount,
    double OverallRoadmapProgress,
    List<TechPhaseDto> Phases,
    List<TechPortfolioProjectDto> PortfolioProjects
);
