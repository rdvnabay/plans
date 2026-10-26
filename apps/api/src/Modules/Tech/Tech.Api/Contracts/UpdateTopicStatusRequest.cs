using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Api.Contracts;

public record UpdateTopicStatusRequest(
    string TopicId,
    TechTopicStatus Status
);
