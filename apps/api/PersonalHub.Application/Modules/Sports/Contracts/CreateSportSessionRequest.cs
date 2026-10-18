namespace PersonalHub.Application.Modules.Sports.Contracts;

public record CreateSportSessionRequest(
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime? SessionDate,
    // Karşılanan günlük plan bloğu; eski istemciler göndermez.
    Guid? PlanBlockId = null
);
