using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;

public sealed record AddTechTopicCommand(
    string UserId,
    string PhaseId,
    string Title,
    string Tag,
    int Order) : ICommand<TechTopic>;
