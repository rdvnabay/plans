namespace PersonalHub.Modules.Books.Application.Commands.AddBookNote;

internal sealed record AddBookNoteCommand(string UserId, Guid BookId, string Content, int? PageNumber);
