namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record IslamTopicProgressDto(
    Guid TopicId,
    Guid CategoryId,
    string Title,
    int TotalMinutes,
    int SessionCount,
    int NotesCount,
    DateTime? LastStudiedAt,
    bool NeedsReview,
    int DaysSinceStudy);
