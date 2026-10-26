using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Api.Contracts;

public record CreateTechResourceRequest(
    string TopicId,
    string Title,
    string Url,
    ResourceType Type
);
