namespace PersonalHub.Modules.DailyTimeline.Application.Contracts;

/// <summary>Day ritual values mapped from the HTTP request by the API layer.</summary>
public sealed record DayRitualsData(
    DateTime? StartedAt,
    DateTime? ClosedAt,
    int? Mood,
    string? Note);
