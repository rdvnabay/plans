using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Commands.AddBookNote;

public sealed record AddBookNoteCommand(
    string UserId,
    Guid BookId,
    string Content,
    int? PageNumber) : ICommand<BookNoteDto>;
