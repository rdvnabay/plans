using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;

public sealed record UpdateIslamTopicCommand(
    string CategoryId,
    string TopicId,
    string Title,
    string? Description,
    int Order = 1) : ICommand<IslamTopicDto>;
