using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Application.Modules.Sports.Contracts;
using PersonalHub.Application.Modules.Sports.Mapping;
using PersonalHub.Application.Time;

namespace PersonalHub.Application.Modules.Sports.Queries.GetSportsCalendar;

public sealed class GetSportsCalendarQueryHandler(ISportRepository sportRepository, IUserTimeZoneProvider timeZoneProvider, TimeProvider timeProvider)
{
    public async Task<SportsCalendarResponse> HandleAsync(GetSportsCalendarQuery query, CancellationToken cancellationToken = default)
    {
        // A missing year or month defaults to the current UTC month.
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var year = query.Year ?? now.Year;
        var month = query.Month ?? now.Month;
        if (month is < 1 or > 12)
            throw new ArgumentOutOfRangeException(nameof(query.Month), "Month must be from 1 to 12.");

        var sessions = (await sportRepository.GetAllSessionsAsync(query.UserId, cancellationToken)).ToList();
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var monthStart = new DateTime(year, month, 1);
        var monthEnd = monthStart.AddMonths(1);
        var monthSessions = sessions.Where(session =>
        {
            var localDate = PersonalHubTime.LocalDate(session.SessionDate, timeZoneId);
            return localDate >= monthStart && localDate < monthEnd;
        }).ToList();
        var days = Enumerable.Range(1, DateTime.DaysInMonth(year, month))
            .Select(dayNumber =>
            {
                var date = new DateTime(year, month, dayNumber);
                var daySessions = monthSessions.Where(session => PersonalHubTime.LocalDate(session.SessionDate, timeZoneId) == date)
                    .OrderBy(session => session.SessionDate).ToList();
                return new SportsCalendarDayDto(
                    date.ToString("yyyy-MM-dd"),
                    daySessions.Sum(session => session.DurationMinutes),
                    daySessions.Count,
                    Math.Round(daySessions.Sum(session => session.DistanceKm ?? 0), 2),
                    daySessions.Sum(session => session.CaloriesBurned ?? 0),
                    daySessions.Select(SportSessionProjection.ToDto).ToList());
            }).ToList();

        return new SportsCalendarResponse(year, month,
            monthSessions.Sum(session => session.DurationMinutes),
            monthSessions.Count,
            Math.Round(monthSessions.Sum(session => session.DistanceKm ?? 0), 2),
            monthSessions.Sum(session => session.CaloriesBurned ?? 0),
            days);
    }
}
