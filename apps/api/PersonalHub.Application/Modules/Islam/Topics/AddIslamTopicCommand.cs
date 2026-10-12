using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Topics;

public sealed record AddIslamTopicCommand(string CategoryId, CreateIslamTopicRequest Request);
