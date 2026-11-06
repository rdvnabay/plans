using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;

public sealed record RecordIslamSessionCommand(
    string UserId,
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes,
    string? ReferenceSource) : ICommand<Guid>;
