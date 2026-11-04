namespace PersonalHub.Modules.Books.Api.Endpoints.AddBookNote;

public record AddBookNoteRequest(
    string Content,
    int? PageNumber
);
