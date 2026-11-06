using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.PatchSportSession;

public sealed record PatchSportSessionCommand(
    string UserId,
    Guid SessionId,
    string? Branch,
    bool BranchSpecified,
    int? DurationMinutes,
    bool DurationMinutesSpecified,
    double? DistanceKm,
    bool DistanceKmSpecified,
    int? CaloriesBurned,
    bool CaloriesBurnedSpecified,
    string? Notes,
    bool NotesSpecified,
    DateTime? SessionDate,
    bool SessionDateSpecified) : ICommand<SportSessionDto>;
