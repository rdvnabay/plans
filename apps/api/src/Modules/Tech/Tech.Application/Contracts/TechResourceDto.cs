using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Contracts;

public record TechResourceDto(
    Guid Id,
    string TopicId,
    string Title,
    string Url,
    ResourceType Type,
    bool IsCompleted
);
