using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Commands.UpdateIslamTopic;

public sealed record UpdateIslamTopicCommand(string CategoryId, string TopicId, CreateIslamTopicRequest Request);
