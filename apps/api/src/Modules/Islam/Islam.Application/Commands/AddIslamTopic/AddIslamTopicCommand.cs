using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;

public sealed record AddIslamTopicCommand(string CategoryId, CreateIslamTopicRequest Request);
