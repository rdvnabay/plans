using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;

public sealed record UpdateIslamTopicCommand(string CategoryId, string TopicId, CreateIslamTopicRequest Request);
