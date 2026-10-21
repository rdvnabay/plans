using System.Collections.Frozen;
using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Dashboard.Contracts;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Application.Time;
using PersonalHub.Domain.Exams;
using PersonalHub.Domain.SharedKernel;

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
    private readonly IExamTopicTypeReader _examTopicTypeReader;

    public GetDashboardSummaryQueryHandler(
        IStudySessionRepository sessionRepository,
        TimeProvider timeProvider,
        IUserTimeZoneProvider timeZoneProvider,
        IExamTopicTypeReader examTopicTypeReader)
    {
        _sessionRepository = sessionRepository;
        _timeProvider = timeProvider;
        _timeZoneProvider = timeZoneProvider;
        _examTopicTypeReader = examTopicTypeReader;
    }

    public async Task<DashboardSummaryDto> HandleAsync(
        GetDashboardSummaryQuery query,
        CancellationToken cancellationToken = default)
    {
        var timeZoneId = await _timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var today = PersonalHubTime.LocalNow(_timeProvider, timeZoneId).Date;
        var trendStart = today.AddDays(-6);
        var dashboardData = await _sessionRepository.GetDashboardDataAsync(
            query.UserId,
            PersonalHubTime.LocalStartOfDayUtc(trendStart, timeZoneId),
            PersonalHubTime.LocalStartOfDayUtc(trendStart, timeZoneId),
            PersonalHubTime.LocalStartOfDayUtc(today.AddDays(1), timeZoneId),
            cancellationToken);
        var moduleTotals = dashboardData.ModuleSummaries.ToDictionary(summary => summary.ModuleType);
        int totalMinutesOverall = dashboardData.ModuleSummaries.Sum(summary => summary.TotalMinutes);
        int totalSessionsOverall = dashboardData.ModuleSummaries.Sum(summary => summary.SessionCount);

        var todaySessions = dashboardData.TrendSessions.Where(s => PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId) == today).ToList();
        int todayMinutes = todaySessions.Sum(s => s.DurationMinutes);
        int currentWeekMinutes = dashboardData.CurrentWeekMinutes;

        int streakDays = 0;
        var activityDates = dashboardData.ActivityInstants
            .Select(instant => PersonalHubTime.LocalDate(instant, timeZoneId))
            .ToHashSet();

        var checkDate = today;
        if (!activityDates.Contains(checkDate))
            checkDate = today.AddDays(-1);

        while (activityDates.Contains(checkDate))
        {
            streakDays++;
            checkDate = checkDate.AddDays(-1);
        }

        var moduleMeta = SessionModules.All.ToDictionary(
            module => module.Type,
            module => (module.Name, module.Key, Color: ModuleColors[module.Type]));

        var moduleBreakdown = new List<ModuleTimeDistributionDto>();
        foreach (var (moduleType, metadata) in moduleMeta)
        {
            moduleTotals.TryGetValue(moduleType, out var moduleSummary);
            int minutes = moduleSummary?.TotalMinutes ?? 0;
            double percentage = totalMinutesOverall > 0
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

        var topModule = moduleBreakdown.OrderByDescending(m => m.TotalMinutes).FirstOrDefault();
        string topModuleKey = topModule?.ModuleKey ?? moduleMeta[ModuleType.Exam].Key;
        string topModuleName = topModule?.ModuleName ?? moduleMeta[ModuleType.Exam].Name;

        var last7DaysTrend = new List<DailyActivityDistributionDto>();
        var turkishCulture = new System.Globalization.CultureInfo("tr-TR");

        for (int offset = 6; offset >= 0; offset--)
        {
            var date = today.AddDays(-offset);
            var daySessions = dashboardData.TrendSessions.Where(s => PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId) == date).ToList();
            int minutes = daySessions.Sum(s => s.DurationMinutes);

            last7DaysTrend.Add(new DailyActivityDistributionDto(
                date.ToString("yyyy-MM-dd"),
                date.ToString("ddd", turkishCulture),
                minutes,
                daySessions.Count));
        }

        var radar = new List<LifeBalanceRadarDto>
        {
            new("Akademik (Sınav)", CalculateDimensionScore(SumMinutes(ModuleType.Exam), 180), SumMinutes(ModuleType.Exam)),
            new("Entelektüel (Kitap)", CalculateDimensionScore(SumMinutes(ModuleType.Library), 120), SumMinutes(ModuleType.Library)),
            new("Dil & Hafıza", CalculateDimensionScore(SumMinutes(ModuleType.Language), 90), SumMinutes(ModuleType.Language)),
            new("Fiziksel (Spor)", CalculateDimensionScore(SumMinutes(ModuleType.Sports), 120), SumMinutes(ModuleType.Sports)),
            new("Manevi (İslam)", CalculateDimensionScore(SumMinutes(ModuleType.Islam), 90), SumMinutes(ModuleType.Islam)),
            new("Mesleki (Yazılım)", CalculateDimensionScore(SumMinutes(ModuleType.Tech), 180), SumMinutes(ModuleType.Tech))
        };

        var examTopicIds = dashboardData.RecentSessions
            .Where(session => session.ModuleType == ModuleType.Exam)
            .Select(session => session.SubjectId)
            .ToHashSet(StringComparer.Ordinal);
        var examTypes = await _examTopicTypeReader.GetExamTypesAsync(examTopicIds, query.UserId, cancellationToken);
        var recentActivities = dashboardData.RecentSessions.Select(session =>
        {
            var (moduleName, moduleKey, _) = moduleMeta.TryGetValue(session.ModuleType, out var metadata)
                ? metadata
                : ("Genel", "general", "#71717a");
            ExamType? examType = examTypes.TryGetValue(session.SubjectId, out var type) ? type : null;
            double? net = session.CorrectCount.HasValue || session.IncorrectCount.HasValue
                ? ExamNetRule.Calculate(examType, session.CorrectCount ?? 0, session.IncorrectCount ?? 0)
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

        int SumMinutes(ModuleType type) => moduleTotals.TryGetValue(type, out var summary)
            ? summary.TotalMinutes
            : 0;
    }

    private static int CalculateDimensionScore(int minutes, int targetMinutes)
    {
        if (targetMinutes <= 0)
            return 0;

        int score = (int)Math.Min(100, minutes / (double)targetMinutes * 100);
        return Math.Max(15, score);
    }
}
