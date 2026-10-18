using PersonalHub.Application.Modules.Islam.Abstractions;
using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Queries.GetPrayerTracking;

public sealed class GetPrayerTrackingQueryHandler(IPrayerTrackingRepository repository)
{
    public async Task<IReadOnlyList<PrayerTrackingDayDto>> HandleAsync(
        GetPrayerTrackingQuery query,
        CancellationToken cancellationToken = default)
    {
        var days = await repository.GetRangeAsync(query.UserId, query.From, query.To, cancellationToken);
        return days.Select(day => new PrayerTrackingDayDto(
            day.Date,
            day.FajrSunnahBefore,
            day.FajrFard,
            day.DhuhrSunnahBefore,
            day.DhuhrFard,
            day.DhuhrSunnahAfter,
            day.AsrSunnahBefore,
            day.AsrFard,
            day.MaghribFard,
            day.MaghribSunnahAfter,
            day.IshaSunnahBefore,
            day.IshaFard,
            day.IshaSunnahAfter,
            day.IshaWitr,
            day.UpdatedAt)).ToList();
    }
}
