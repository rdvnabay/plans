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
}
