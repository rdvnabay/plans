namespace PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;

internal sealed record RecordReadingSessionCommand(string UserId, Guid BookId, int? StartPage, int? EndPage, int NewCurrentPage, string? Notes, DateTimeOffset? SessionDate, Guid? PlanBlockId);
