namespace PersonalHub.Application.Modules.Islam.Contracts;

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
