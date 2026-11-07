using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechResource;

public sealed record AddTechResourceCommand(
    string UserId,
    TechTopicId TopicId,
    string Title,
    string Url,
    ResourceType Type) : ICommand;
