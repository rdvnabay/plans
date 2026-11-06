using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Tech.Application.Commands.RecordTechSession;

public sealed record RecordTechSessionCommand(
    string UserId,
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes) : ICommand<Guid>;
