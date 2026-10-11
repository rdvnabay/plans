using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Infrastructure.Services;

public class DashboardService : IDashboardService
{
    private readonly IStudySessionRepository _sessionRepository;

    public DashboardService(IStudySessionRepository sessionRepository)
    {
        _sessionRepository = sessionRepository;
    }

    public async Task<DashboardSummaryDto> GetDashboardSummaryAsync(string userId, CancellationToken cancellationToken = default)
    {
        var allSessions = (await _sessionRepository.GetAllAsync(userId, cancellationToken)).ToList();
        var now = DateTime.UtcNow;
        var today = now.Date;

        int totalMinutesOverall = allSessions.Sum(s => s.DurationMinutes);
        int totalSessionsOverall = allSessions.Count;

        // Bugün ve bu hafta (son 7 gün)
        var todaySessions = allSessions.Where(s => s.CreatedAt.Date == today).ToList();
        int todayMinutes = todaySessions.Sum(s => s.DurationMinutes);

        var weekStartDate = today.AddDays(-6);
        var weekSessions = allSessions.Where(s => s.CreatedAt.Date >= weekStartDate).ToList();
        int currentWeekMinutes = weekSessions.Sum(s => s.DurationMinutes);

        // Streak Hesabı (geriye doğru ardışık gün kontrolü)
        int streakDays = 0;
        var activityDates = allSessions.Select(s => s.CreatedAt.Date).Distinct().OrderByDescending(d => d).ToHashSet();

        var checkDate = today;
        if (!activityDates.Contains(checkDate))
        {
            // Eğer bugün henüz çalışma yapılmadıysa dün tamamlandıysa seriyi dünden kontrol et
            checkDate = today.AddDays(-1);
        }

        while (activityDates.Contains(checkDate))
        {
            streakDays++;
            checkDate = checkDate.AddDays(-1);
        }

        // Modül Dağılımı ve Renkleri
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
        foreach (var (mType, meta) in moduleMeta)
        {
            var mSessions = allSessions.Where(s => s.ModuleType == mType).ToList();
            int mMins = mSessions.Sum(s => s.DurationMinutes);
            double percentage = totalMinutesOverall > 0 ? Math.Round((double)mMins / totalMinutesOverall * 100, 1) : 0;

            moduleBreakdown.Add(new ModuleTimeDistributionDto(
                meta.Name,
                meta.Key,
                meta.Color,
                mMins,
                mSessions.Count,
                percentage
            ));
        }

        var topModule = moduleBreakdown.OrderByDescending(m => m.TotalMinutes).FirstOrDefault();
        string topModuleKey = topModule?.ModuleKey ?? "exam";
        string topModuleName = topModule?.ModuleName ?? "Sınav Hazırlık";

        // Son 7 Günlük Çapraz Zaman Akışı
        var last7DaysTrend = new List<DailyActivityDistributionDto>();
        var trCulture = new System.Globalization.CultureInfo("tr-TR");

        for (int i = 6; i >= 0; i--)
        {
            var d = today.AddDays(-i);
            var daySessions = allSessions.Where(s => s.CreatedAt.Date == d).ToList();
            int dayMins = daySessions.Sum(s => s.DurationMinutes);

            last7DaysTrend.Add(new DailyActivityDistributionDto(
                d.ToString("yyyy-MM-dd"),
                d.ToString("ddd", trCulture),
                dayMins,
                daySessions.Count
            ));
        }

        // Yaşam Dengesi Radarı (Life Balance Radar: 6 Yaşam Boyutu)
        var radar = new List<LifeBalanceRadarDto>
        {
            new("Akademik (Sınav)", CalculateDimensionScore(allSessions, ModuleType.Exam, 180), allSessions.Where(s => s.ModuleType == ModuleType.Exam).Sum(s => s.DurationMinutes)),
            new("Entelektüel (Kitap)", CalculateDimensionScore(allSessions, ModuleType.Library, 120), allSessions.Where(s => s.ModuleType == ModuleType.Library).Sum(s => s.DurationMinutes)),
            new("Dil & Hafıza", CalculateDimensionScore(allSessions, ModuleType.Language, 90), allSessions.Where(s => s.ModuleType == ModuleType.Language).Sum(s => s.DurationMinutes)),
            new("Fiziksel (Spor)", CalculateDimensionScore(allSessions, ModuleType.Sports, 120), allSessions.Where(s => s.ModuleType == ModuleType.Sports).Sum(s => s.DurationMinutes)),
            new("Manevi (İslam)", CalculateDimensionScore(allSessions, ModuleType.Islam, 90), allSessions.Where(s => s.ModuleType == ModuleType.Islam).Sum(s => s.DurationMinutes)),
            new("Mesleki (Yazılım)", CalculateDimensionScore(allSessions, ModuleType.Tech, 180), allSessions.Where(s => s.ModuleType == ModuleType.Tech).Sum(s => s.DurationMinutes))
        };

        // Son 10 Aktivite Akışı (Activity Feed)
        var recentActivities = allSessions.Take(10).Select(s =>
        {
            var (mName, mKey, _) = moduleMeta.TryGetValue(s.ModuleType, out var tupleVal) ? tupleVal : ("Genel", "general", "#71717a");
            double? net = null;
            if (s.CorrectCount.HasValue || s.IncorrectCount.HasValue)
            {
                int c = s.CorrectCount ?? 0;
                int inc = s.IncorrectCount ?? 0;
                net = Math.Round(c - (inc / 4.0), 2);
            }

            return new RecentActivityItemDto(
                s.Id,
                mKey,
                mName,
                s.SubjectName,
                s.DurationMinutes,
                s.CorrectCount,
                s.IncorrectCount,
                s.TotalCount,
                net,
                s.Notes,
                s.CreatedAt
            );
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
            recentActivities
        );
    }

    private static int CalculateDimensionScore(List<StudySession> sessions, ModuleType type, int targetMinutes)
    {
        int mins = sessions.Where(s => s.ModuleType == type).Sum(s => s.DurationMinutes);
        if (targetMinutes <= 0) return 0;
        int score = (int)Math.Min(100, (mins / (double)targetMinutes) * 100);
        return Math.Max(15, score); // Grafik görseli için minimum %15 taban değer
    }
}
