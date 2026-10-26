namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record IslamSummaryDto(
    int TotalMinutes,
    int TotalSessions,
    int TotalNotes,
    int DueReviewsCount,
    List<IslamCategoryProgressDto> Categories,
    List<IslamTopicProgressDto> DueReviewTopics,
    List<IslamNoteDto> RecentNotes);
