namespace PersonalHub.Modules.Books.Api.Endpoints.RecordReadingSession;

public record RecordReadingSessionRequest(
    int NewCurrentPage,
    int DurationMinutes,
    string? Notes,
    DateTimeOffset? SessionDate = null,
    int? StartPage = null,
    int? EndPage = null,
    // Karşılanan günlük plan bloğu; eski istemciler göndermez.
    Guid? PlanBlockId = null
);
