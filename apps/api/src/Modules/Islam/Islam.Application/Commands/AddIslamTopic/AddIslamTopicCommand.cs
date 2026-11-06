using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;

public sealed record AddIslamTopicCommand(
    string CategoryId,
    string Title,
    string? Description,
    int Order = 1) : ICommand<IslamTopicDto>;
