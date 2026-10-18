namespace PersonalHub.Application.Modules.Books.Contracts;

public record AddBookNoteRequest(
    string Content,
    int? PageNumber
);
