using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;

public sealed record RecordReadingSessionCommand(
    string UserId,
    Guid BookId,
    int? StartPage,
    int? EndPage,
    int NewCurrentPage,
    int DurationMinutes,
    string? Notes,
    DateTimeOffset? SessionDate,
    Guid? PlanBlockId) : ICommand<Guid>;
