using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;

public sealed record UpsertPrayerTrackingCommand(
    string UserId,
    DateOnly Date,
    bool FajrSunnahBefore, bool FajrFard,
    bool DhuhrSunnahBefore, bool DhuhrFard, bool DhuhrSunnahAfter,
    bool AsrSunnahBefore, bool AsrFard,
    bool MaghribFard, bool MaghribSunnahAfter,
    bool IshaSunnahBefore, bool IshaFard, bool IshaSunnahAfter, bool IshaWitr) : ICommand<PrayerTrackingDayDto>;
