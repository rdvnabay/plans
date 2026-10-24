namespace PersonalHub.Modules.Books.Api.Contracts;

public record AddBookNoteRequest(
    string Content,
    int? PageNumber
);
