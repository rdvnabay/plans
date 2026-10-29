using System.Collections.Frozen;
using PersonalHub.Application.Modules.Dashboard.Contracts;
using PersonalHub.BuildingBlocks.Application.Time;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Contracts;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Application.Modules.Dashboard.Queries.GetDashboardSummary;

public sealed class GetDashboardSummaryQueryHandler
{
    // Every module in SessionModules.All needs a color here.
    private static readonly FrozenDictionary<ModuleType, string> ModuleColors = new Dictionary<ModuleType, string>
    {
        [ModuleType.Exam] = "#f59e0b",
        [ModuleType.Library] = "#6366f1",
        [ModuleType.Language] = "#a855f7",
        [ModuleType.Sports] = "#10b981",
        [ModuleType.Islam] = "#ec4899",
        [ModuleType.Tech] = "#14b8a6",
    }.ToFrozenDictionary();

    private readonly IStudySessionRepository _sessionRepository;
    private readonly TimeProvider _timeProvider;

    private readonly IUserTimeZoneProvider _timeZoneProvider;
    private readonly IExamStudyInsightsApi _examStudyInsightsApi;

    public GetDashboardSummaryQueryHandler(
        IStudySessionRepository sessionRepository,
        TimeProvider timeProvider,
        IUserTimeZoneProvider timeZoneProvider,
        IExamStudyInsightsApi examStudyInsightsApi)
    {
        _sessionRepository = sessionRepository;
        _timeProvider = timeProvider;
        _timeZoneProvider = timeZoneProvider;
        _examStudyInsightsApi = examStudyInsightsApi;
    }

    public async Task<DashboardSummaryDto> HandleAsync(
        GetDashboardSummaryQuery query,
        CancellationToken cancellationToken = default)
    {
        var timeZoneId = await _timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var today = PersonalHubTime.LocalNow(_timeProvider, timeZoneId).Date;
        var trendStart = today.AddDays(-6);
        var weekStart = today.AddDays(-(((int)today.DayOfWeek + 6) % 7));
        var dashboardData = await _sessionRepository.GetDashboardDataAsync(
            query.UserId,
            PersonalHubTime.LocalStartOfDayUtc(weekStart, timeZoneId),
            PersonalHubTime.LocalStartOfDayUtc(trendStart, timeZoneId),
            PersonalHubTime.LocalStartOfDayUtc(today.AddDays(1), timeZoneId),
            cancellationToken);

        var moduleTotals = dashboardData.ModuleSummaries.ToDictionary(summary => summary.ModuleType);
        var totalMinutesOverall = dashboardData.ModuleSummaries.Sum(summary => summary.TotalMinutes);
        var totalSessionsOverall = dashboardData.ModuleSummaries.Sum(summary => summary.SessionCount);
        var todayMinutes = dashboardData.TrendSessions
            .Where(session => PersonalHubTime.LocalDate(session.CreatedAt, timeZoneId) == today)
            .Sum(session => session.DurationMinutes);
        var moduleMeta = SessionModules.All.ToDictionary(
            module => module.Type,
            module => (module.Name, module.Key, Color: ModuleColors[module.Type]));

        var moduleBreakdown = BuildModuleBreakdown(moduleMeta, moduleTotals, totalMinutesOverall);
        var topModule = moduleBreakdown.OrderByDescending(distribution => distribution.TotalMinutes).FirstOrDefault();
        var recentActivities = await BuildRecentActivitiesAsync(
            dashboardData.RecentSessions,
            moduleMeta,
            query.UserId,
            cancellationToken);

        return new DashboardSummaryDto(
            totalMinutesOverall,
            totalSessionsOverall,
            dashboardData.CurrentWeekMinutes,
            todayMinutes,
            CountStreakDays(dashboardData.ActivityInstants, today, timeZoneId),
            topModule?.ModuleKey ?? moduleMeta[ModuleType.Exam].Key,
            topModule?.ModuleName ?? moduleMeta[ModuleType.Exam].Name,
            moduleBreakdown,
            BuildLast7DaysTrend(dashboardData.TrendSessions, today, timeZoneId),
            BuildLifeBalanceRadar(moduleTotals),
            recentActivities);
    }

    private static List<ModuleTimeDistributionDto> BuildModuleBreakdown(
        Dictionary<ModuleType, (string Name, string Key, string Color)> moduleMeta,
        Dictionary<ModuleType, StudySessionModuleSummary> moduleTotals,
        int totalMinutesOverall)
    {
        var moduleBreakdown = new List<ModuleTimeDistributionDto>();
        foreach (var (moduleType, metadata) in moduleMeta)
        {
            moduleTotals.TryGetValue(moduleType, out var moduleSummary);
            var minutes = moduleSummary?.TotalMinutes ?? 0;
            var percentage = totalMinutesOverall > 0
                ? Math.Round((double)minutes / totalMinutesOverall * 100, 1)
                : 0;

            moduleBreakdown.Add(new ModuleTimeDistributionDto(
                metadata.Name,
                metadata.Key,
                metadata.Color,
                minutes,
                moduleSummary?.SessionCount ?? 0,
                percentage));
        }

        return moduleBreakdown;
    }

    private static int CountStreakDays(IReadOnlyList<DateTime> activityInstants, DateTime today, string timeZoneId)
    {
        var activityDates = activityInstants
            .Select(instant => PersonalHubTime.LocalDate(instant, timeZoneId))
            .ToHashSet();

        var checkDate = activityDates.Contains(today) ? today : today.AddDays(-1);
        var streakDays = 0;
        while (activityDates.Contains(checkDate))
        {
            streakDays++;
            checkDate = checkDate.AddDays(-1);
        }

        return streakDays;
    }

    private static List<DailyActivityDistributionDto> BuildLast7DaysTrend(
        IReadOnlyList<StudySession> trendSessions,
        DateTime today,
        string timeZoneId)
    {
        var last7DaysTrend = new List<DailyActivityDistributionDto>();
        var turkishCulture = new System.Globalization.CultureInfo("tr-TR");

        for (var offset = 6; offset >= 0; offset--)
        {
            var date = today.AddDays(-offset);
            var daySessions = trendSessions
                .Where(session => PersonalHubTime.LocalDate(session.CreatedAt, timeZoneId) == date)
                .ToList();

            last7DaysTrend.Add(new DailyActivityDistributionDto(
                date.ToString("yyyy-MM-dd"),
                date.ToString("ddd", turkishCulture),
                daySessions.Sum(session => session.DurationMinutes),
                daySessions.Count));
        }

        return last7DaysTrend;
    }

    private static List<LifeBalanceRadarDto> BuildLifeBalanceRadar(
        Dictionary<ModuleType, StudySessionModuleSummary> moduleTotals) => new()
        {
            new("Akademik (Sınav)", CalculateDimensionScore(SumMinutes(moduleTotals, ModuleType.Exam), 180), SumMinutes(moduleTotals, ModuleType.Exam)),
            new("Entelektüel (Kitap)", CalculateDimensionScore(SumMinutes(moduleTotals, ModuleType.Library), 120), SumMinutes(moduleTotals, ModuleType.Library)),
            new("Dil & Hafıza", CalculateDimensionScore(SumMinutes(moduleTotals, ModuleType.Language), 90), SumMinutes(moduleTotals, ModuleType.Language)),
            new("Fiziksel (Spor)", CalculateDimensionScore(SumMinutes(moduleTotals, ModuleType.Sports), 120), SumMinutes(moduleTotals, ModuleType.Sports)),
            new("Manevi (İslam)", CalculateDimensionScore(SumMinutes(moduleTotals, ModuleType.Islam), 90), SumMinutes(moduleTotals, ModuleType.Islam)),
            new("Mesleki (Yazılım)", CalculateDimensionScore(SumMinutes(moduleTotals, ModuleType.Tech), 180), SumMinutes(moduleTotals, ModuleType.Tech))
        };

    private async Task<List<RecentActivityItemDto>> BuildRecentActivitiesAsync(
        IReadOnlyList<StudySession> recentSessions,
        Dictionary<ModuleType, (string Name, string Key, string Color)> moduleMeta,
        string userId,
        CancellationToken cancellationToken)
    {
        var examTopicIds = recentSessions
            .Where(session => session.ModuleType == ModuleType.Exam)
            .Select(session => session.SubjectId)
            .ToHashSet(StringComparer.Ordinal);
        var examTypes = await _examStudyInsightsApi.GetExamTypeKeysAsync(examTopicIds, userId, cancellationToken);

        return recentSessions.Select(session =>
        {
            var (moduleName, moduleKey, _) = moduleMeta.TryGetValue(session.ModuleType, out var metadata)
                ? metadata
                : ("Genel", "general", "#71717a");
            examTypes.TryGetValue(session.SubjectId, out var examTypeKey);
            var net = _examStudyInsightsApi.CalculateSessionNet(session.ModuleType == ModuleType.Exam, session.CorrectCount, session.IncorrectCount, examTypeKey);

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
    }

    private static int SumMinutes(Dictionary<ModuleType, StudySessionModuleSummary> moduleTotals, ModuleType moduleType) =>
        moduleTotals.TryGetValue(moduleType, out var summary) ? summary.TotalMinutes : 0;

    private static int CalculateDimensionScore(int minutes, int targetMinutes)
    {
        if (targetMinutes <= 0)
            return 0;

        int score = (int)Math.Min(100, minutes / (double)targetMinutes * 100);
        return Math.Max(15, score);
    }
}
