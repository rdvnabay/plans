using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Commands.RecordTechSession;

public sealed record RecordTechSessionCommand(
    string UserId,
    TechTopicId TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes) : ICommand<Guid>;
