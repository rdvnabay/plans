namespace PersonalHub.Modules.StudySessions.Api.Endpoints.AdjustStudySession;

/// <summary>Verilmeyen alan değişmez.</summary>
public sealed record AdjustStudySessionRequest(
    DateTimeOffset? SessionDate,
    int? DurationMinutes,
    string? SubjectName = null,
    int? StartPage = null,
    int? EndPage = null,
    string? Notes = null);