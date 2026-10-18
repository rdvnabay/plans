using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Contracts;

public record UpdateTopicStatusRequest(
    string TopicId,
    TechTopicStatus Status
);
