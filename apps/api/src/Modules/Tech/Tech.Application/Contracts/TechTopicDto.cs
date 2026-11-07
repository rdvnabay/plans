using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Contracts;

public record TechTopicDto(
    Guid Id,
    Guid PhaseId,
    string Title,
    string Tag,
    TechTopicStatus Status,
    int TotalMinutes,
    int SessionCount,
    List<TechResourceDto> Resources
);
