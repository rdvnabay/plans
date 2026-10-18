namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed record IslamSummaryDto(
    int TotalMinutes,
    int TotalSessions,
    int TotalNotes,
    int DueReviewsCount,
    List<IslamCategoryProgressDto> Categories,
    List<IslamTopicProgressDto> DueReviewTopics,
    List<IslamNoteDto> RecentNotes);
