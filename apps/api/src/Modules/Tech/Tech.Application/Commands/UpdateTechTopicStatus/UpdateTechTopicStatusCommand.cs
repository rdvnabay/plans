using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopicStatus;

public sealed record UpdateTechTopicStatusCommand(
    string UserId,
    TechTopicId TopicId,
    TechTopicStatus Status) : ICommand;
