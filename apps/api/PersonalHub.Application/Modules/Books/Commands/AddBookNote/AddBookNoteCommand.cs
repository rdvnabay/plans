namespace PersonalHub.Application.Modules.Books.Commands.AddBookNote;

public sealed record AddBookNoteCommand(string UserId, Guid BookId, string Content, int? PageNumber);
