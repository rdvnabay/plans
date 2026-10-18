using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Contracts;

public record TechResourceDto(
    Guid Id,
    string TopicId,
    string Title,
    string Url,
    ResourceType Type,
    bool IsCompleted
);
