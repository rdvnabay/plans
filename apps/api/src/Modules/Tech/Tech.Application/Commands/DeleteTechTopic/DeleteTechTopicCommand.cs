using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;

public sealed record DeleteTechTopicCommand(
    string UserId,
    TechPhaseId PhaseId,
    TechTopicId TopicId) : ICommand;
