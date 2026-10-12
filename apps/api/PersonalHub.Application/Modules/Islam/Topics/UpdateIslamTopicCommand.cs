using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Topics;

public sealed record UpdateIslamTopicCommand(string CategoryId, string TopicId, CreateIslamTopicRequest Request);
