namespace PersonalHub.Application.Modules.Tech.Contracts;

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
