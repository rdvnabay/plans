using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Books.Commands.RecordReadingSession;

public sealed record RecordReadingSessionCommand(string UserId, Guid BookId, UpdateBookProgressRequest Request);
