using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;

public sealed record UpdateTechTopicCommand(
    string UserId,
    string PhaseId,
    string TopicId,
    string Title,
    string Tag,
    int Order) : ICommand<TechTopic>;
