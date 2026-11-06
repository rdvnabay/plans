using System.Globalization;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;
using PersonalHub.Modules.Sports.Application.Mapping;
using PersonalHub.Modules.Sports.Application.Time;
using PersonalHub.Modules.Sports.Contracts;


namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsAnalytics;

internal sealed class GetSportsAnalyticsQueryHandler : IQueryHandler<GetSportsAnalyticsQuery, SportsAnalyticsResponse>
{
    private readonly ISportRepository _sportRepository;
    private readonly TimeProvider _timeProvider;
    private readonly ISportsTimeZoneApi _timeZoneProvider;

    public GetSportsAnalyticsQueryHandler(ISportRepository sportRepository, TimeProvider timeProvider, ISportsTimeZoneApi timeZoneProvider)
    {
        _sportRepository = sportRepository;
        _timeProvider = timeProvider;
        _timeZoneProvider = timeZoneProvider;
    }
    private static readonly CultureInfo TurkishCulture = CultureInfo.GetCultureInfo("tr-TR");

    public async Task<SportsAnalyticsResponse> HandleAsync(
        GetSportsAnalyticsQuery query,
        CancellationToken cancellationToken = default)
    {
        var sessions = (await _sportRepository.GetAllSessionsAsync(query.UserId, cancellationToken)).ToList();
        var timeframe = query.Timeframe;
        var timeZoneId = await _timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var now = SportsTime.LocalNow(_timeProvider, timeZoneId);
        var periods = timeframe switch
        {
            AnalyticsTimeframe.Daily => GetDailyPeriods(sessions, now, timeZoneId),
            AnalyticsTimeframe.Weekly => GetWeeklyPeriods(sessions, now, timeZoneId),
            AnalyticsTimeframe.Monthly => GetMonthlyPeriods(sessions, now, timeZoneId),
            _ => GetYearlyPeriods(sessions, now, timeZoneId)
        };

        var selectedSessionIds = periods.SelectMany(period => period.Sessions).Select(session => session.Id).ToHashSet();
        var selectedSessions = sessions.Where(session => selectedSessionIds.Contains(session.Id.Value)).ToList();
        var totalMinutes = selectedSessions.Sum(session => session.DurationMinutes);
        var branchBreakdown = selectedSessions.GroupBy(session => session.Branch)
            .Select(group => new BranchStatDto(
                group.Key,
                group.Sum(session => session.DurationMinutes),
                group.Count(),
                totalMinutes > 0 ? Math.Round((double)group.Sum(session => session.DurationMinutes) / totalMinutes * 100, 1) : 0))
            .OrderByDescending(branch => branch.TotalMinutes)
            .ToList();

        return new SportsAnalyticsResponse(
            timeframe.ToString().ToLowerInvariant(),
            totalMinutes,
            selectedSessions.Count,
            Math.Round(selectedSessions.Sum(session => session.DistanceKm ?? 0), 2),
            selectedSessions.Sum(session => session.CaloriesBurned ?? 0),
            selectedSessions.Select(session => SportsTime.LocalDate(session.SessionDate, timeZoneId)).Distinct().Count(),
            periods,
            branchBreakdown);
    }

    private static List<SportPeriodStatDto> GetDailyPeriods(List<Domain.Sports.SportSession> sessions, DateTime now, string timeZoneId) =>
        Enumerable.Range(0, 14).Select(offset =>
        {
            var date = now.Date.AddDays(-offset);
            var periodSessions = sessions.Where(session => SportsTime.LocalDate(session.SessionDate, timeZoneId) == date).ToList();
            var label = offset switch
            {
                0 => "Bugün",
                1 => "Dün",
                _ => date.ToString("dd MMM ddd", TurkishCulture)
            };
            return ToPeriod(label, date.ToString("yyyy-MM-dd"), periodSessions);
        }).ToList();

    private static List<SportPeriodStatDto> GetWeeklyPeriods(List<Domain.Sports.SportSession> sessions, DateTime now, string timeZoneId) =>
        Enumerable.Range(0, 8).Select(offset =>
        {
            var weekStart = StartOfWeek(now).AddDays(-7 * offset);
            var weekEnd = weekStart.AddDays(7);
            var periodSessions = sessions.Where(session => SportsTime.LocalDate(session.SessionDate, timeZoneId) >= weekStart && SportsTime.LocalDate(session.SessionDate, timeZoneId) < weekEnd).ToList();
            var label = offset switch
            {
                0 => "Bu Hafta",
                1 => "Geçen Hafta",
                _ => $"{offset}. Hafta Önce"
            };
            return ToPeriod(label, $"{weekStart:dd MMM} - {weekEnd.AddDays(-1):dd MMM}", periodSessions);
        }).ToList();

    private static List<SportPeriodStatDto> GetMonthlyPeriods(List<Domain.Sports.SportSession> sessions, DateTime now, string timeZoneId) =>
        Enumerable.Range(0, 6).Select(offset =>
        {
            var monthStart = new DateTime(now.Year, now.Month, 1).AddMonths(-offset);
            var monthEnd = monthStart.AddMonths(1);
            var periodSessions = sessions.Where(session => SportsTime.LocalDate(session.SessionDate, timeZoneId) >= monthStart && SportsTime.LocalDate(session.SessionDate, timeZoneId) < monthEnd).ToList();
            return ToPeriod(monthStart.ToString("MMMM yyyy", TurkishCulture),
                $"{monthStart:dd MMM} - {monthEnd.AddDays(-1):dd MMM}", periodSessions);
        }).ToList();

    private static List<SportPeriodStatDto> GetYearlyPeriods(List<Domain.Sports.SportSession> sessions, DateTime now, string timeZoneId) =>
        Enumerable.Range(0, 3).Select(offset =>
        {
            var year = now.Year - offset;
            var periodSessions = sessions.Where(session => SportsTime.LocalDate(session.SessionDate, timeZoneId).Year == year).ToList();
            return ToPeriod(year.ToString(), $"{year} Yılı", periodSessions);
        }).ToList();

    private static SportPeriodStatDto ToPeriod(string label, string dateRange, List<Domain.Sports.SportSession> sessions) =>
        new(label, dateRange,
            sessions.Sum(session => session.DurationMinutes),
            sessions.Count,
            Math.Round(sessions.Sum(session => session.DistanceKm ?? 0), 2),
            sessions.Sum(session => session.CaloriesBurned ?? 0),
            sessions.Select(SportSessionProjection.ToDto).ToList());

    private static DateTime StartOfWeek(DateTime date) =>
        date.Date.AddDays(-(((int)date.DayOfWeek + 6) % 7));
}
