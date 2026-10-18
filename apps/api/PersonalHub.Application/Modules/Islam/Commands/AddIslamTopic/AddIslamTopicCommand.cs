using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Commands.AddIslamTopic;

public sealed record AddIslamTopicCommand(string CategoryId, CreateIslamTopicRequest Request);
