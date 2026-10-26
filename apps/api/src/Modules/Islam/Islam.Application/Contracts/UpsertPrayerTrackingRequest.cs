namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record UpsertPrayerTrackingRequest(
    DateOnly Date,
    bool FajrSunnahBefore, bool FajrFard,
    bool DhuhrSunnahBefore, bool DhuhrFard, bool DhuhrSunnahAfter,
    bool AsrSunnahBefore, bool AsrFard,
    bool MaghribFard, bool MaghribSunnahAfter,
    bool IshaSunnahBefore, bool IshaFard, bool IshaSunnahAfter, bool IshaWitr);
