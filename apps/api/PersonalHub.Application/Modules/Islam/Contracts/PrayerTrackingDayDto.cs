namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed record PrayerTrackingDayDto(
    DateOnly Date,
    bool FajrSunnahBefore, bool FajrFard,
    bool DhuhrSunnahBefore, bool DhuhrFard, bool DhuhrSunnahAfter,
    bool AsrSunnahBefore, bool AsrFard,
    bool MaghribFard, bool MaghribSunnahAfter,
    bool IshaSunnahBefore, bool IshaFard, bool IshaSunnahAfter, bool IshaWitr,
    DateTime UpdatedAt);
