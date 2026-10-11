using PersonalHub.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace PersonalHub.Application.DTOs;

public record CreateBookRequest(
    [Required, StringLength(250)] string Title,
    [Required, StringLength(150)] string Author,
    [StringLength(20)] string? Isbn,
    [StringLength(100)] string? Category,
    [Range(1, 100000)] int TotalPages,
    BookStatus Status
);

public record UpdateBookRequest(
    [Required, StringLength(250)] string Title,
    [Required, StringLength(150)] string Author,
    [StringLength(20)] string? Isbn,
    [StringLength(100)] string? Category,
    [Range(1, 100000)] int TotalPages,
    [Range(0, 100000)] int CurrentPage,
    BookStatus Status
);

public record UpdateBookProgressRequest(
    [Range(0, 100000)] int NewCurrentPage,
    [Range(1, 1440)] int DurationMinutes,
    [StringLength(2000)] string? Notes
);

public record AddBookNoteRequest(
    [Required, StringLength(2000)] string Content,
    [Range(0, 100000)] int? PageNumber
);

public record BookNoteDto(
    Guid Id,
    Guid BookId,
    string Content,
    int? PageNumber,
    DateTime CreatedAt
);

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
    List<BookNoteDto> Notes
);

public record LibrarySummaryDto(
    int TotalBooks,
    int CurrentlyReading,
    int CompletedBooks,
    int TotalPagesRead,
    int TotalMinutesRead,
    List<BookDetailDto> Books
);
