using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Application.Contracts;

public record BookDetailDto(
    Guid Id,
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    int CurrentPage,
    double ProgressPercentage,
    BookStatus Status,
    int TotalMinutesRead,
    int SessionCount,
    int? Rating,
    string? Summary,
    DateTime? LastReadAt,
    List<BookNoteDto> Notes,
    int CurrentReadingCycle,
    List<ReadingCycleDto> ReadingCycles,
    List<ReadingSessionDto> ReadingSessions
);
