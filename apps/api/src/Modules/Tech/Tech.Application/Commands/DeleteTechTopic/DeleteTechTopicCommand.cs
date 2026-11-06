using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;

public sealed record DeleteTechTopicCommand(
    string UserId,
    string PhaseId,
    string TopicId) : ICommand;
