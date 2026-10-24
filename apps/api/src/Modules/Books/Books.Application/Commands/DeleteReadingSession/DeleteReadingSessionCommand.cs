namespace PersonalHub.Modules.Books.Application.Commands.DeleteReadingSession;

internal sealed record DeleteReadingSessionCommand(string UserId, Guid BookId, Guid SessionId);
