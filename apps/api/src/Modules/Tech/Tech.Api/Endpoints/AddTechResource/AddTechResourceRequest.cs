using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Api.Endpoints.AddTechResource;

public sealed record AddTechResourceRequest(
    string TopicId,
    string Title,
    string Url,
    ResourceType Type);