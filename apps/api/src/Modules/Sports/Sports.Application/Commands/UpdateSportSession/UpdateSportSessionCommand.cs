namespace PersonalHub.Modules.Sports.Application.Commands.UpdateSportSession;

internal sealed record UpdateSportSessionCommand(string UserId, Guid SessionId, string Branch, int DurationMinutes, double? DistanceKm, int? CaloriesBurned, string? Notes, DateTime? SessionDate);
