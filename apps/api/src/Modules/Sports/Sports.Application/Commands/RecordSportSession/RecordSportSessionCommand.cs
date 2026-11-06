using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.RecordSportSession;

public sealed record RecordSportSessionCommand(
    string UserId,
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime? SessionDate,
    Guid? PlanBlockId) : ICommand<SportSessionDto>;
