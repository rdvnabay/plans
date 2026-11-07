using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Islam.Application.Commands.DeleteIslamTopic;

public sealed record DeleteIslamTopicCommand(Guid CategoryId, Guid TopicId) : ICommand;
