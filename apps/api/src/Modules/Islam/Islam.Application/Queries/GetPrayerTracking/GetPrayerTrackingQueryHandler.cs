using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Queries.GetPrayerTracking;

internal sealed class GetPrayerTrackingQueryHandler(
    IPrayerTrackingRepository repository) : IQueryHandler<GetPrayerTrackingQuery, IReadOnlyList<PrayerTrackingDayDto>>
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
