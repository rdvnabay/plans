using PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;

namespace PersonalHub.Modules.Books.Api.Endpoints.RecordReadingSession;

internal static class RecordReadingSessionMapping
{
    // DurationMinutes mevcut sözleşmede doğrulanır; command süreyi okuma kaydından türetir.
    internal static RecordReadingSessionCommand ToCommand(this RecordReadingSessionRequest request, string userId, Guid bookId) =>
        new(userId, bookId, request.StartPage, request.EndPage, request.NewCurrentPage, request.Notes, request.SessionDate, request.PlanBlockId);
}
