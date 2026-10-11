using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Sports.Queries.GetSportsSummary;

public sealed class GetSportsSummaryQueryHandler(ISportRepository sportRepository)
{
    public async Task<SportsSummaryDto> HandleAsync(GetSportsSummaryQuery query, CancellationToken cancellationToken = default)
    {
        var sessions = (await sportRepository.GetAllSessionsAsync(query.UserId, cancellationToken)).ToList();
        var records = await sportRepository.GetRecordsAsync(query.UserId, cancellationToken);
        var totalMinutes = sessions.Sum(session => session.DurationMinutes);
        var today = DateTime.UtcNow.Date;
        var weekStart = today.AddDays(-(int)today.DayOfWeek + (int)DayOfWeek.Monday);
        var weekMinutes = sessions.Where(session => session.SessionDate >= weekStart).Sum(session => session.DurationMinutes);

        var branchBreakdown = sessions.GroupBy(session => session.Branch)
            .Select(group => new BranchStatDto(
                group.Key,
                group.Sum(session => session.DurationMinutes),
                group.Count(),
                totalMinutes > 0 ? Math.Round((double)group.Sum(session => session.DurationMinutes) / totalMinutes * 100, 1) : 0))
            .OrderByDescending(branch => branch.TotalMinutes)
            .ToList();

        var activityDates = sessions.Select(session => session.SessionDate.Date).ToHashSet();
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
                var daySessions = sessions.Where(session => session.SessionDate.Date == date).ToList();
                return new DailyActivityDto(date.ToString("yyyy-MM-dd"),
                    daySessions.Sum(session => session.DurationMinutes), daySessions.Count);
            })
            .ToList();

        var recentSessions = sessions.Take(10).Select(SportSessionProjection.ToDto).ToList();
        var personalRecords = records.Select(record => new PersonalRecordDto(
            record.Id, record.Branch, record.Title, record.Value, record.Unit, record.AchievedAt)).ToList();

        return new SportsSummaryDto(totalMinutes, sessions.Count, weekMinutes, streak,
            branchBreakdown, personalRecords, heatmap, recentSessions);
    }
}
