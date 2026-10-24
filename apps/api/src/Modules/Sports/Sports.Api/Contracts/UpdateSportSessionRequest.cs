namespace PersonalHub.Modules.Sports.Api.Contracts;

public record UpdateSportSessionRequest(
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime? SessionDate
);
