namespace PersonalHub.Modules.Sports.Application.Commands.RecordSportSession;

internal sealed record RecordSportSessionCommand(string UserId, string Branch, int DurationMinutes, double? DistanceKm, int? CaloriesBurned, string? Notes, DateTime? SessionDate, Guid? PlanBlockId);
