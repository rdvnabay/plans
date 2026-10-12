namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed record CreateIslamTopicRequest(string Title, string? Description, int Order = 1);

public sealed record CreateIslamSessionRequest(
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes,
    string? ReferenceSource);

public sealed record CreateIslamNoteRequest(
    string TopicId,
    string Title,
    string Content,
    string? ReferenceSource);

public sealed record IslamTopicProgressDto(
    string TopicId,
    string CategoryId,
    string Title,
    int TotalMinutes,
    int SessionCount,
    int NotesCount,
    DateTime? LastStudiedAt,
    bool NeedsReview,
    int DaysSinceStudy);

public sealed record IslamCategoryProgressDto(
    string CategoryId,
    string CategoryName,
    string Icon,
    string Color,
    int TotalMinutes,
    int CompletedTopicsCount,
    int TotalTopicsCount,
    double MasteryPercentage,
    List<IslamTopicProgressDto> Topics);

public sealed record IslamNoteDto(
    Guid Id,
    string TopicId,
    string Title,
    string Content,
    string? ReferenceSource,
    DateTime CreatedAt);

public sealed record IslamSummaryDto(
    int TotalMinutes,
    int TotalSessions,
    int TotalNotes,
    int DueReviewsCount,
    List<IslamCategoryProgressDto> Categories,
    List<IslamTopicProgressDto> DueReviewTopics,
    List<IslamNoteDto> RecentNotes);
