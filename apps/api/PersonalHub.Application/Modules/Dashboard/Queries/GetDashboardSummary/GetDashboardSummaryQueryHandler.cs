using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Application.Time;

namespace PersonalHub.Application.Modules.Dashboard.Queries.GetDashboardSummary;

public sealed class GetDashboardSummaryQueryHandler
{
    private readonly IStudySessionRepository _sessionRepository;
    private readonly TimeProvider _timeProvider;

    private readonly IUserTimeZoneProvider _timeZoneProvider;

    public GetDashboardSummaryQueryHandler(IStudySessionRepository sessionRepository, TimeProvider timeProvider, IUserTimeZoneProvider timeZoneProvider)
    {
        _sessionRepository = sessionRepository;
        _timeProvider = timeProvider;
        _timeZoneProvider = timeZoneProvider;
    }

    public async Task<DashboardSummaryDto> HandleAsync(
        GetDashboardSummaryQuery query,
        CancellationToken cancellationToken = default)
    {
        var allSessions = (await _sessionRepository.GetAllAsync(query.UserId, cancellationToken)).ToList();
        var timeZoneId = await _timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var today = PersonalHubTime.LocalNow(_timeProvider, timeZoneId).Date;

        int totalMinutesOverall = allSessions.Sum(s => s.DurationMinutes);
        int totalSessionsOverall = allSessions.Count;

        var todaySessions = allSessions.Where(s => PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId) == today).ToList();
        int todayMinutes = todaySessions.Sum(s => s.DurationMinutes);

        var weekStartDate = today.AddDays(-6);
        var weekSessions = allSessions.Where(s => PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId) >= weekStartDate).ToList();
        int currentWeekMinutes = weekSessions.Sum(s => s.DurationMinutes);

        int streakDays = 0;
        var activityDates = allSessions.Select(s => PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId)).Distinct().OrderByDescending(d => d).ToHashSet();

        var checkDate = today;
        if (!activityDates.Contains(checkDate))
            checkDate = today.AddDays(-1);

        while (activityDates.Contains(checkDate))
        {
            streakDays++;
            checkDate = checkDate.AddDays(-1);
        }

        var moduleMeta = new Dictionary<ModuleType, (string Name, string Key, string Color)>
        {
            { ModuleType.Exam, ("Sınav Hazırlık", "exam", "#f59e0b") },
            { ModuleType.Library, ("Kitap Rafı", "library", "#6366f1") },
            { ModuleType.Language, ("Dil Öğrenme", "language", "#a855f7") },
            { ModuleType.Sports, ("Spor Takibi", "sports", "#10b981") },
            { ModuleType.Islam, ("İslami Gelişim", "islam", "#ec4899") },
            { ModuleType.Tech, ("Yazılım & YZ", "tech", "#14b8a6") }
        };

        var moduleBreakdown = new List<ModuleTimeDistributionDto>();
        foreach (var (moduleType, metadata) in moduleMeta)
        {
            var moduleSessions = allSessions.Where(s => s.ModuleType == moduleType).ToList();
            int minutes = moduleSessions.Sum(s => s.DurationMinutes);
            double percentage = totalMinutesOverall > 0
                ? Math.Round((double)minutes / totalMinutesOverall * 100, 1)
                : 0;

            moduleBreakdown.Add(new ModuleTimeDistributionDto(
                metadata.Name,
                metadata.Key,
                metadata.Color,
                minutes,
                moduleSessions.Count,
                percentage));
        }

        var topModule = moduleBreakdown.OrderByDescending(m => m.TotalMinutes).FirstOrDefault();
        string topModuleKey = topModule?.ModuleKey ?? "exam";
        string topModuleName = topModule?.ModuleName ?? "Sınav Hazırlık";

        var last7DaysTrend = new List<DailyActivityDistributionDto>();
        var turkishCulture = new System.Globalization.CultureInfo("tr-TR");

        for (int offset = 6; offset >= 0; offset--)
        {
            var date = today.AddDays(-offset);
            var daySessions = allSessions.Where(s => PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId) == date).ToList();
            int minutes = daySessions.Sum(s => s.DurationMinutes);

            last7DaysTrend.Add(new DailyActivityDistributionDto(
                date.ToString("yyyy-MM-dd"),
                date.ToString("ddd", turkishCulture),
                minutes,
                daySessions.Count));
        }

        var radar = new List<LifeBalanceRadarDto>
        {
            new("Akademik (Sınav)", CalculateDimensionScore(allSessions, ModuleType.Exam, 180), SumMinutes(ModuleType.Exam)),
            new("Entelektüel (Kitap)", CalculateDimensionScore(allSessions, ModuleType.Library, 120), SumMinutes(ModuleType.Library)),
            new("Dil & Hafıza", CalculateDimensionScore(allSessions, ModuleType.Language, 90), SumMinutes(ModuleType.Language)),
            new("Fiziksel (Spor)", CalculateDimensionScore(allSessions, ModuleType.Sports, 120), SumMinutes(ModuleType.Sports)),
            new("Manevi (İslam)", CalculateDimensionScore(allSessions, ModuleType.Islam, 90), SumMinutes(ModuleType.Islam)),
            new("Mesleki (Yazılım)", CalculateDimensionScore(allSessions, ModuleType.Tech, 180), SumMinutes(ModuleType.Tech))
        };

        var recentActivities = allSessions.Take(10).Select(session =>
        {
            var (moduleName, moduleKey, _) = moduleMeta.TryGetValue(session.ModuleType, out var metadata)
                ? metadata
                : ("Genel", "general", "#71717a");
            double? net = session.CorrectCount.HasValue || session.IncorrectCount.HasValue
                ? Math.Round((session.CorrectCount ?? 0) - ((session.IncorrectCount ?? 0) / 4.0), 2)
                : null;

            return new RecentActivityItemDto(
                session.Id,
                moduleKey,
                moduleName,
                session.SubjectName,
                session.DurationMinutes,
                session.CorrectCount,
                session.IncorrectCount,
                session.TotalCount,
                net,
                session.Notes,
                session.CreatedAt);
        }).ToList();

        return new DashboardSummaryDto(
            totalMinutesOverall,
            totalSessionsOverall,
            currentWeekMinutes,
            todayMinutes,
            streakDays,
            topModuleKey,
            topModuleName,
            moduleBreakdown,
            last7DaysTrend,
            radar,
            recentActivities);

        int SumMinutes(ModuleType type) => allSessions
            .Where(session => session.ModuleType == type)
            .Sum(session => session.DurationMinutes);
    }

    private static int CalculateDimensionScore(List<StudySession> sessions, ModuleType type, int targetMinutes)
    {
        int minutes = sessions.Where(s => s.ModuleType == type).Sum(s => s.DurationMinutes);
        if (targetMinutes <= 0)
            return 0;

        int score = (int)Math.Min(100, minutes / (double)targetMinutes * 100);
        return Math.Max(15, score);
    }
}
