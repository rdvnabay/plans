namespace PersonalHub.Modules.Tech.Application.Contracts;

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
