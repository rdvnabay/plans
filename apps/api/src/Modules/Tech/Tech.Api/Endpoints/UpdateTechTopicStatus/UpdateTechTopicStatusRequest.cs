using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Api.Endpoints.UpdateTechTopicStatus;

public sealed record UpdateTechTopicStatusRequest(
    string TopicId,
    TechTopicStatus Status);