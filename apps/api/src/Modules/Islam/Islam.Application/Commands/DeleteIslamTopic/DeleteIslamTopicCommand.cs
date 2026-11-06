using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Islam.Application.Commands.DeleteIslamTopic;

public sealed record DeleteIslamTopicCommand(string CategoryId, string TopicId) : ICommand;
