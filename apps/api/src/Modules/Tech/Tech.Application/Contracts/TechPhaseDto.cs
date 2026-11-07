namespace PersonalHub.Modules.Tech.Application.Contracts;

public record TechPhaseDto(
    Guid Id,
    string PhaseNumber,
    string Title,
    string Subtitle,
    int TotalTopics,
    int CompletedTopics,
    double ProgressPercentage,
    List<TechTopicDto> Topics
);
