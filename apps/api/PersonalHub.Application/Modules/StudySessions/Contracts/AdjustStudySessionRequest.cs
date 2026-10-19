namespace PersonalHub.Application.Modules.StudySessions.Contracts;

/// <summary>Verilmeyen alan değişmez.</summary>
public sealed record AdjustStudySessionRequest(
    DateTimeOffset? SessionDate,
    int? DurationMinutes);
