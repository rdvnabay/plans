namespace PersonalHub.Application.Modules.Books.Contracts;

public record LibrarySummaryDto(
    int TotalBooks,
    int CurrentlyReading,
    int CompletedBooks,
    int TotalPagesRead,
    int TotalMinutesRead,
    List<BookDetailDto> Books,
    List<DeletedBookReadingDto> DeletedBookSessions
);
