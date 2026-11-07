using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;

public sealed record UpdateTechTopicCommand(
    string UserId,
    TechPhaseId PhaseId,
    TechTopicId TopicId,
    string Title,
    string Tag,
    int Order) : ICommand<TechTopicDto>;
