using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Contracts;

public record CreateTechResourceRequest(
    string TopicId,
    string Title,
    string Url,
    ResourceType Type
);
