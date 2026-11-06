using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.UpdateSportSession;

public sealed record UpdateSportSessionCommand(
    string UserId,
    Guid SessionId,
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime? SessionDate) : ICommand<SportSessionDto>;
