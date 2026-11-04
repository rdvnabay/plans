namespace PersonalHub.Modules.DailyTimeline.Api.Contracts;

/// <summary>HTTP values for day start/end rituals.</summary>
public sealed record DayRitualsRequest(
    DateTime? StartedAt,
    DateTime? ClosedAt,
    int? Mood,
    string? Note);
