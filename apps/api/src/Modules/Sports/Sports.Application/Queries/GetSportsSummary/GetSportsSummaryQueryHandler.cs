using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;
using PersonalHub.Modules.Sports.Application.Mapping;
using PersonalHub.Modules.Sports.Application.Time;
using PersonalHub.Modules.Sports.Contracts;


namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsSummary;

internal sealed class GetSportsSummaryQueryHandler : IQueryHandler<GetSportsSummaryQuery, SportsSummaryDto>
{
    private readonly ISportRepository _sportRepository;
    private readonly TimeProvider _timeProvider;
    private readonly ISportsTimeZoneApi _timeZoneProvider;

    public GetSportsSummaryQueryHandler(ISportRepository sportRepository, TimeProvider timeProvider, ISportsTimeZoneApi timeZoneProvider)
    {
        _sportRepository = sportRepository;
        _timeProvider = timeProvider;
        _timeZoneProvider = timeZoneProvider;
    }
    public async Task<SportsSummaryDto> HandleAsync(GetSportsSummaryQuery query, CancellationToken cancellationToken = default)
    {
        var sessions = (await _sportRepository.GetAllSessionsAsync(query.UserId, cancellationToken)).ToList();
        var records = await _sportRepository.GetRecordsAsync(query.UserId, cancellationToken);
        var totalMinutes = sessions.Sum(session => session.DurationMinutes);
        var timeZoneId = await _timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var today = SportsTime.LocalNow(_timeProvider, timeZoneId).Date;
        var weekStart = today.AddDays(-(((int)today.DayOfWeek + 6) % 7));
        var weekMinutes = sessions.Where(session => SportsTime.LocalDate(session.SessionDate, timeZoneId) >= weekStart).Sum(session => session.DurationMinutes);

        var branchBreakdown = sessions.GroupBy(session => session.Branch)
            .Select(group => new BranchStatDto(
                group.Key,
                group.Sum(session => session.DurationMinutes),
                group.Count(),
                totalMinutes > 0 ? Math.Round((double)group.Sum(session => session.DurationMinutes) / totalMinutes * 100, 1) : 0))
            .OrderByDescending(branch => branch.TotalMinutes)
            .ToList();

        var activityDates = sessions.Select(session => SportsTime.LocalDate(session.SessionDate, timeZoneId)).ToHashSet();
        var checkDate = today;
        if (!activityDates.Contains(checkDate) && activityDates.Contains(checkDate.AddDays(-1)))
            checkDate = checkDate.AddDays(-1);

        int streak = 0;
        while (activityDates.Contains(checkDate))
        {
            streak++;
            checkDate = checkDate.AddDays(-1);
        }

        var heatmap = Enumerable.Range(0, 14)
            .Select(offset => today.AddDays(offset - 13))
            .Select(date =>
            {
                var daySessions = sessions.Where(session => SportsTime.LocalDate(session.SessionDate, timeZoneId) == date).ToList();
                return new DailyActivityDto(date.ToString("yyyy-MM-dd"),
                    daySessions.Sum(session => session.DurationMinutes), daySessions.Count);
            })
            .ToList();

        var recentSessions = sessions.Take(10).Select(SportSessionProjection.ToDto).ToList();
        var personalRecords = records.Select(record => new PersonalRecordDto(
            record.Id.Value, record.Branch, record.Title, record.Value, record.Unit, record.AchievedAt)).ToList();

        return new SportsSummaryDto(totalMinutes, sessions.Count, weekMinutes, streak,
            branchBreakdown, personalRecords, heatmap, recentSessions);
    }
}
