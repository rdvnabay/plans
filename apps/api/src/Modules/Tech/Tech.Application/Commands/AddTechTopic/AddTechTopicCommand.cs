using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;

public sealed record AddTechTopicCommand(
    string UserId,
    TechPhaseId PhaseId,
    string Title,
    string Tag,
    int Order) : ICommand<TechTopicDto>;
