using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Contracts;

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
