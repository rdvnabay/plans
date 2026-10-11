namespace PersonalHub.Application.DTOs;

public record CreateIslamTopicRequest(string Title, string? Description, int Order = 1);

public record CreateIslamSessionRequest(
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes,
    string? ReferenceSource
);

public record CreateIslamNoteRequest(
    string TopicId,
    string Title,
    string Content,
    string? ReferenceSource
);

public record IslamTopicProgressDto(
    string TopicId,
    string CategoryId,
    string Title,
    int TotalMinutes,
    int SessionCount,
    int NotesCount,
    DateTime? LastStudiedAt,
    bool NeedsReview, // Spaced Repetition (7+ gün geçince tekrar uyarısı)
    int DaysSinceStudy
);

public record IslamCategoryProgressDto(
    string CategoryId,
    string CategoryName,
    string Icon,
    string Color,
    int TotalMinutes,
    int CompletedTopicsCount,
    int TotalTopicsCount,
    double MasteryPercentage,
    List<IslamTopicProgressDto> Topics
);

public record IslamNoteDto(
    Guid Id,
    string TopicId,
    string Title,
    string Content,
    string? ReferenceSource,
    DateTime CreatedAt
);

public record IslamSummaryDto(
    int TotalMinutes,
    int TotalSessions,
    int TotalNotes,
    int DueReviewsCount,
    List<IslamCategoryProgressDto> Categories,
    List<IslamTopicProgressDto> DueReviewTopics,
    List<IslamNoteDto> RecentNotes
);
