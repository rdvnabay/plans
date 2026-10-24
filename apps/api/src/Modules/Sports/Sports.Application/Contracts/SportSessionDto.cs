namespace PersonalHub.Modules.Sports.Application.Contracts;

public record SportSessionDto(
    Guid Id,
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime SessionDate,
    DateTime CreatedAt,
    Guid? PlanBlockId = null
);
