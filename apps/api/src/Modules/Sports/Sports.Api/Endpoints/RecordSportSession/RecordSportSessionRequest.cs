namespace PersonalHub.Modules.Sports.Api.Endpoints.RecordSportSession;

public sealed record RecordSportSessionRequest(
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime? SessionDate,
    Guid? PlanBlockId = null);