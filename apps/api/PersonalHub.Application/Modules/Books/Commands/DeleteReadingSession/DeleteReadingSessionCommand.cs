namespace PersonalHub.Application.Modules.Books.Commands.DeleteReadingSession;

public sealed record DeleteReadingSessionCommand(string UserId, Guid BookId, Guid SessionId);
