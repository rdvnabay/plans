using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Infrastructure.Services;

public class SportService : ISportService
{
    private readonly ISportRepository _sportRepository;
    private readonly IStudySessionRepository _sessionRepository;

    public SportService(ISportRepository sportRepository, IStudySessionRepository sessionRepository)
    {
        _sportRepository = sportRepository;
        _sessionRepository = sessionRepository;
    }

    public async Task<SportsSummaryDto> GetSummaryAsync(string userId, CancellationToken cancellationToken = default)
    {
        var sessions = (await _sportRepository.GetAllSessionsAsync(userId, cancellationToken)).ToList();
        var records = (await _sportRepository.GetRecordsAsync(userId, cancellationToken)).ToList();

        int totalMinutes = sessions.Sum(s => s.DurationMinutes);
        int totalSessions = sessions.Count;

        // Bu haftaki süre
        var startOfWeek = DateTime.UtcNow.Date.AddDays(-(int)DateTime.UtcNow.DayOfWeek + (int)DayOfWeek.Monday);
        int weekMinutes = sessions.Where(s => s.SessionDate >= startOfWeek).Sum(s => s.DurationMinutes);

        // Branş dağılımı
        var branchGroups = sessions.GroupBy(s => s.Branch).ToList();
        var branchBreakdown = branchGroups.Select(g => new BranchStatDto(
            g.Key,
            g.Sum(s => s.DurationMinutes),
            g.Count(),
            totalMinutes > 0 ? Math.Round((double)g.Sum(s => s.DurationMinutes) / totalMinutes * 100, 1) : 0
        )).OrderByDescending(b => b.TotalMinutes).ToList();

        // Seri (Streak) Hesabı
        var activeDates = sessions
            .Select(s => s.SessionDate.Date)
            .Distinct()
            .OrderByDescending(d => d)
            .ToList();

        int streak = 0;
        var checkDate = DateTime.UtcNow.Date;

        // Bugün antrenman yoksa dün yapılmışsa seri devam eder
        if (!activeDates.Contains(checkDate) && activeDates.Contains(checkDate.AddDays(-1)))
        {
            checkDate = checkDate.AddDays(-1);
        }

        while (activeDates.Contains(checkDate))
        {
            streak++;
            checkDate = checkDate.AddDays(-1);
        }

        // Son 14 günlük aktivite ısı haritası
        var heatmap = new List<DailyActivityDto>();
        for (int i = 13; i >= 0; i--)
        {
            var day = DateTime.UtcNow.Date.AddDays(-i);
            var daySessions = sessions.Where(s => s.SessionDate.Date == day).ToList();
            heatmap.Add(new DailyActivityDto(
                day.ToString("yyyy-MM-dd"),
                daySessions.Sum(s => s.DurationMinutes),
                daySessions.Count
            ));
        }

        var sessionDtos = sessions.Take(10).Select(s => new SportSessionDto(
            s.Id,
            s.Branch,
            s.DurationMinutes,
            s.DistanceKm,
            s.CaloriesBurned,
            s.Notes,
            s.SessionDate,
            s.CreatedAt
        )).ToList();

        var recordDtos = records.Select(r => new PersonalRecordDto(
            r.Id,
            r.Branch,
            r.Title,
            r.Value,
            r.Unit,
            r.AchievedAt
        )).ToList();

        return new SportsSummaryDto(
            totalMinutes,
            totalSessions,
            weekMinutes,
            streak,
            branchBreakdown,
            recordDtos,
            heatmap,
            sessionDtos
        );
    }

    public async Task<SportSessionDto> RecordSessionAsync(string userId, CreateSportSessionRequest request, CancellationToken cancellationToken = default)
    {
        var session = new SportSession
        {
            UserId = userId,
            Branch = request.Branch,
            DurationMinutes = request.DurationMinutes,
            DistanceKm = request.DistanceKm,
            CaloriesBurned = request.CaloriesBurned,
            Notes = request.Notes,
            SessionDate = request.SessionDate ?? DateTime.UtcNow
        };

        await _sportRepository.AddSessionAsync(session, cancellationToken);

        // Ortak StudySession motoruna kayıt (DRY & Modüller arası tutarlılık)
        var coreSession = new StudySession
        {
            UserId = userId,
            ModuleType = ModuleType.Sports,
            SubjectId = request.Branch,
            SubjectName = $"{request.Branch} Seansı",
            DurationMinutes = request.DurationMinutes,
            Notes = request.Notes
        };
        await _sessionRepository.AddAsync(coreSession, cancellationToken);

        // Kişisel rekor kontrolü
        if (request.DistanceKm.HasValue)
        {
            var existingRecords = (await _sportRepository.GetRecordsAsync(userId, cancellationToken))
                .Where(r => r.Branch == request.Branch && r.Unit == "km")
                .ToList();

            var maxDistRecord = existingRecords.FirstOrDefault();
            if (maxDistRecord == null)
            {
                await _sportRepository.AddRecordAsync(new PersonalRecord
                {
                    UserId = userId,
                    Branch = request.Branch,
                    Title = $"En Uzun {request.Branch} Mesafesi",
                    Value = request.DistanceKm.Value,
                    Unit = "km"
                }, cancellationToken);
            }
            else if (request.DistanceKm.Value > maxDistRecord.Value)
            {
                maxDistRecord.Value = request.DistanceKm.Value;
                maxDistRecord.AchievedAt = DateTime.UtcNow;
                await _sportRepository.UpdateRecordAsync(maxDistRecord, cancellationToken);
            }
        }

        return new SportSessionDto(
            session.Id,
            session.Branch,
            session.DurationMinutes,
            session.DistanceKm,
            session.CaloriesBurned,
            session.Notes,
            session.SessionDate,
            session.CreatedAt
        );
    }

    public async Task DeleteSessionAsync(Guid sessionId, CancellationToken cancellationToken = default)
    {
        await _sportRepository.DeleteSessionAsync(sessionId, cancellationToken);
    }

    public async Task<SportsAnalyticsResponse> GetAnalyticsAsync(string userId, string timeframe, CancellationToken cancellationToken = default)
    {
        var sessions = (await _sportRepository.GetAllSessionsAsync(userId, cancellationToken)).ToList();
        var now = DateTime.UtcNow;

        var periods = new List<SportPeriodStatDto>();
        var tf = timeframe.ToLowerInvariant();

        if (tf == "daily")
        {
            // Son 14 gün tek tek
            for (int i = 0; i < 14; i++)
            {
                var targetDate = now.Date.AddDays(-i);
                var daySessions = sessions.Where(s => s.SessionDate.Date == targetDate).ToList();
                periods.Add(new SportPeriodStatDto(
                    i == 0 ? "Bugün" : i == 1 ? "Dün" : targetDate.ToString("dd MMM ddd", new System.Globalization.CultureInfo("tr-TR")),
                    targetDate.ToString("yyyy-MM-dd"),
                    daySessions.Sum(s => s.DurationMinutes),
                    daySessions.Count,
                    Math.Round(daySessions.Sum(s => s.DistanceKm ?? 0), 2),
                    daySessions.Sum(s => s.CaloriesBurned ?? 0),
                    daySessions.Select(MapToDto).ToList()
                ));
            }
        }
        else if (tf == "weekly")
        {
            // Son 8 hafta
            for (int i = 0; i < 8; i++)
            {
                var weekStart = now.Date.AddDays(-(int)now.DayOfWeek + (int)DayOfWeek.Monday).AddDays(-7 * i);
                var weekEnd = weekStart.AddDays(6);
                var weekSessions = sessions.Where(s => s.SessionDate.Date >= weekStart && s.SessionDate.Date <= weekEnd).ToList();
                periods.Add(new SportPeriodStatDto(
                    i == 0 ? "Bu Hafta" : i == 1 ? "Geçen Hafta" : $"{i}. Hafta Önce",
                    $"{weekStart:dd MMM} - {weekEnd:dd MMM}",
                    weekSessions.Sum(s => s.DurationMinutes),
                    weekSessions.Count,
                    Math.Round(weekSessions.Sum(s => s.DistanceKm ?? 0), 2),
                    weekSessions.Sum(s => s.CaloriesBurned ?? 0),
                    weekSessions.Select(MapToDto).ToList()
                ));
            }
        }
        else if (tf == "monthly")
        {
            // Son 6 ay
            for (int i = 0; i < 6; i++)
            {
                var monthDate = now.AddMonths(-i);
                var monthStart = new DateTime(monthDate.Year, monthDate.Month, 1);
                var monthEnd = monthStart.AddMonths(1).AddDays(-1);
                var monthSessions = sessions.Where(s => s.SessionDate.Date >= monthStart && s.SessionDate.Date <= monthEnd).ToList();
                periods.Add(new SportPeriodStatDto(
                    monthStart.ToString("MMMM yyyy", new System.Globalization.CultureInfo("tr-TR")),
                    $"{monthStart:dd MMM} - {monthEnd:dd MMM}",
                    monthSessions.Sum(s => s.DurationMinutes),
                    monthSessions.Count,
                    Math.Round(monthSessions.Sum(s => s.DistanceKm ?? 0), 2),
                    monthSessions.Sum(s => s.CaloriesBurned ?? 0),
                    monthSessions.Select(MapToDto).ToList()
                ));
            }
        }
        else // yearly
        {
            // Son 3 yıl
            for (int i = 0; i < 3; i++)
            {
                int year = now.Year - i;
                var yearSessions = sessions.Where(s => s.SessionDate.Year == year).ToList();
                periods.Add(new SportPeriodStatDto(
                    year.ToString(),
                    $"{year} Yılı",
                    yearSessions.Sum(s => s.DurationMinutes),
                    yearSessions.Count,
                    Math.Round(yearSessions.Sum(s => s.DistanceKm ?? 0), 2),
                    yearSessions.Sum(s => s.CaloriesBurned ?? 0),
                    yearSessions.Select(MapToDto).ToList()
                ));
            }
        }

        // Branş dağılımı
        int totalMinutes = sessions.Sum(s => s.DurationMinutes);
        var branchGroups = sessions.GroupBy(s => s.Branch).ToList();
        var branchBreakdown = branchGroups.Select(g => new BranchStatDto(
            g.Key,
            g.Sum(s => s.DurationMinutes),
            g.Count(),
            totalMinutes > 0 ? Math.Round((double)g.Sum(s => s.DurationMinutes) / totalMinutes * 100, 1) : 0
        )).OrderByDescending(b => b.TotalMinutes).ToList();

        return new SportsAnalyticsResponse(
            tf,
            totalMinutes,
            sessions.Count,
            Math.Round(sessions.Sum(s => s.DistanceKm ?? 0), 2),
            sessions.Sum(s => s.CaloriesBurned ?? 0),
            periods,
            branchBreakdown
        );
    }

    public async Task<List<SportSessionDto>> ImportHuaweiActivitiesAsync(string userId, HuaweiSportImportRequest request, CancellationToken cancellationToken = default)
    {
        var imported = new List<SportSessionDto>();
        if (request?.Activities == null || request.Activities.Count == 0) return imported;

        foreach (var act in request.Activities)
        {
            var branch = NormalizeHuaweiBranch(act.ActivityType);
            int durationMinutes = act.DurationMinutes ?? (act.DurationSeconds.HasValue ? Math.Max(1, act.DurationSeconds.Value / 60) : 30);
            double? distance = act.DistanceKm ?? (act.DistanceMeters.HasValue ? Math.Round(act.DistanceMeters.Value / 1000.0, 2) : null);
            var sessionDate = act.StartTime ?? DateTime.UtcNow;

            var createReq = new CreateSportSessionRequest(
                branch,
                durationMinutes,
                distance,
                act.Calories,
                act.Note ?? "Huawei Fit 3 Akıllı Saat Verisi",
                sessionDate
            );

            var saved = await RecordSessionAsync(userId, createReq, cancellationToken);
            imported.Add(saved);
        }

        return imported;
    }

    private static string NormalizeHuaweiBranch(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return "Koşu";
        var r = raw.ToLowerInvariant();
        if (r.Contains("run") || r.Contains("koşu") || r.Contains("jogging")) return "Koşu";
        if (r.Contains("walk") || r.Contains("yürüyüş")) return "Yürüyüş";
        if (r.Contains("cycle") || r.Contains("bike") || r.Contains("bisiklet")) return "Bisiklet";
        if (r.Contains("swim") || r.Contains("yüzme")) return "Yüzme";
        if (r.Contains("fitness") || r.Contains("strength") || r.Contains("ağırlık") || r.Contains("workout")) return "Fitness";
        if (r.Contains("yoga") || r.Contains("pilates")) return "Yoga";
        if (r.Contains("football") || r.Contains("futbol")) return "Futbol";
        if (r.Contains("basketball") || r.Contains("basketbol")) return "Basketbol";
        return raw.Trim();
    }

    public async Task<SportsCalendarResponse> GetCalendarAsync(string userId, int year, int month, CancellationToken cancellationToken = default)
    {
        var sessions = (await _sportRepository.GetAllSessionsAsync(userId, cancellationToken)).ToList();
        var monthStart = new DateTime(year, month, 1);
        var daysInMonth = DateTime.DaysInMonth(year, month);
        var monthEnd = new DateTime(year, month, daysInMonth, 23, 59, 59);

        var monthSessions = sessions
            .Where(s => s.SessionDate >= monthStart && s.SessionDate <= monthEnd)
            .ToList();

        var days = new List<SportsCalendarDayDto>();
        for (int day = 1; day <= daysInMonth; day++)
        {
            var dayDate = new DateTime(year, month, day);
            var daySessions = monthSessions
                .Where(s => s.SessionDate.Date == dayDate)
                .OrderBy(s => s.SessionDate)
                .ToList();

            days.Add(new SportsCalendarDayDto(
                dayDate.ToString("yyyy-MM-dd"),
                daySessions.Sum(s => s.DurationMinutes),
                daySessions.Count,
                Math.Round(daySessions.Sum(s => s.DistanceKm ?? 0), 2),
                daySessions.Sum(s => s.CaloriesBurned ?? 0),
                daySessions.Select(MapToDto).ToList()
            ));
        }

        return new SportsCalendarResponse(
            year,
            month,
            monthSessions.Sum(s => s.DurationMinutes),
            monthSessions.Count,
            Math.Round(monthSessions.Sum(s => s.DistanceKm ?? 0), 2),
            monthSessions.Sum(s => s.CaloriesBurned ?? 0),
            days
        );
    }

    public async Task<SportsComparisonResponse> ComparePeriodsAsync(
        string userId,
        DateTime startA,
        DateTime endA,
        DateTime startB,
        DateTime endB,
        string labelA,
        string labelB,
        CancellationToken cancellationToken = default)
    {
        var sessions = (await _sportRepository.GetAllSessionsAsync(userId, cancellationToken)).ToList();

        var metricsA = ComputePeriodMetrics(sessions, startA, endA, labelA);
        var metricsB = ComputePeriodMetrics(sessions, startB, endB, labelB);

        double CalcDelta(double a, double b) => b == 0 ? (a > 0 ? 100.0 : 0.0) : Math.Round(((a - b) / b) * 100.0, 1);

        return new SportsComparisonResponse(
            metricsA,
            metricsB,
            CalcDelta(metricsA.TotalMinutes, metricsB.TotalMinutes),
            CalcDelta(metricsA.TotalSessions, metricsB.TotalSessions),
            CalcDelta(metricsA.TotalDistanceKm, metricsB.TotalDistanceKm),
            CalcDelta(metricsA.TotalCalories, metricsB.TotalCalories)
        );
    }

    private static SportsPeriodMetricsDto ComputePeriodMetrics(List<SportSession> allSessions, DateTime start, DateTime end, string label)
    {
        var sDate = start.Date;
        var eDate = end.Date.AddDays(1).AddTicks(-1);

        var list = allSessions
            .Where(s => s.SessionDate >= sDate && s.SessionDate <= eDate)
            .ToList();

        int totalMin = list.Sum(s => s.DurationMinutes);
        int count = list.Count;
        double dist = Math.Round(list.Sum(s => s.DistanceKm ?? 0), 2);
        int cal = list.Sum(s => s.CaloriesBurned ?? 0);
        double avg = count > 0 ? Math.Round((double)totalMin / count, 1) : 0;

        var branchGroups = list.GroupBy(s => s.Branch).ToList();
        var branchBreakdown = branchGroups.Select(g => new BranchStatDto(
            g.Key,
            g.Sum(s => s.DurationMinutes),
            g.Count(),
            totalMin > 0 ? Math.Round((double)g.Sum(s => s.DurationMinutes) / totalMin * 100, 1) : 0
        )).OrderByDescending(b => b.TotalMinutes).ToList();

        return new SportsPeriodMetricsDto(
            label,
            start,
            end,
            totalMin,
            count,
            dist,
            cal,
            avg,
            branchBreakdown
        );
    }

    private static SportSessionDto MapToDto(SportSession s) => new(
        s.Id,
        s.Branch,
        s.DurationMinutes,
        s.DistanceKm,
        s.CaloriesBurned,
        s.Notes,
        s.SessionDate,
        s.CreatedAt
    );
}
