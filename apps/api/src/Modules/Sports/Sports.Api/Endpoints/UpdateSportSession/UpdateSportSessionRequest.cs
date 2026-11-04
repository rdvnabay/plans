namespace PersonalHub.Modules.Sports.Api.Endpoints.UpdateSportSession;

public sealed record UpdateSportSessionRequest(
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime? SessionDate);