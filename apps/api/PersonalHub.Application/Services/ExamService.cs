using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Application.Time;

namespace PersonalHub.Application.Services;

public class ExamService : IExamService
{
    private readonly IStudySessionRepository _sessionRepository;
    private readonly IExamRepository _examRepository;
    private readonly TimeProvider _timeProvider;
    private readonly IUserTimeZoneProvider _timeZoneProvider;

    public ExamService(IStudySessionRepository sessionRepository, IExamRepository examRepository, TimeProvider timeProvider, IUserTimeZoneProvider timeZoneProvider)
    {
        _sessionRepository = sessionRepository;
        _examRepository = examRepository;
        _timeProvider = timeProvider;
        _timeZoneProvider = timeZoneProvider;
    }

    public async Task<IEnumerable<ExamSubject>> GetCurriculumAsync(ExamType examType, CancellationToken cancellationToken = default)
    {
        return await _examRepository.GetCurriculumAsync(examType, cancellationToken);
    }

    public async Task<ExamSummaryResponse> GetExamSummaryAsync(string userId, ExamType examType, CancellationToken cancellationToken = default)
    {
        var subjects = (await _examRepository.GetCurriculumAsync(examType, cancellationToken)).ToList();
        var sessions = (await _sessionRepository.GetAllAsync(userId, cancellationToken))
            .Where(s => s.ModuleType == ModuleType.Exam)
            .ToList();

        var topicProgresses = new List<ExamProgressDto>();

        foreach (var subject in subjects)
        {
            foreach (var topic in subject.Topics)
            {
                var topicSessions = sessions.Where(s => s.SubjectId == topic.Id).ToList();
                int totalMins = topicSessions.Sum(s => s.DurationMinutes);
                int correct = topicSessions.Sum(s => s.CorrectCount ?? 0);
                int incorrect = topicSessions.Sum(s => s.IncorrectCount ?? 0);
                int totalQ = topicSessions.Sum(s => s.TotalCount ?? (correct + incorrect));
                if (totalQ == 0 && (correct + incorrect > 0)) totalQ = correct + incorrect;

                // Net Hesaplama: LGS'de 3 yanlış 1 doğruyu, diğerlerinde (TYT, AYT, KPSS) 4 yanlış 1 doğruyu götürür
                double wrongRatio = examType == ExamType.Lgs ? 3.0 : 4.0;
                double netScore = Math.Round(correct - (incorrect / wrongRatio), 2);
                DateTime? lastStudied = topicSessions.Any() ? topicSessions.Max(s => s.CreatedAt) : null;
                double accuracy = totalQ > 0 ? Math.Round((double)correct / totalQ * 100, 1) : 0;

                // Mastery Score
                int durationScore = Math.Min(40, (int)((totalMins / 120.0) * 40));
                int accuracyScore = totalQ > 0 ? (int)((accuracy / 100.0) * 40) : 0;
                int freqScore = Math.Min(20, topicSessions.Count * 4);
                int mastery = durationScore + accuracyScore + freqScore;

                topicProgresses.Add(new ExamProgressDto(
                    subject.Id,
                    subject.Name,
                    topic.Id,
                    topic.Name,
                    totalMins,
                    topicSessions.Count,
                    correct,
                    incorrect,
                    totalQ,
                    netScore,
                    accuracy,
                    mastery,
                    lastStudied
                ));
            }
        }

        int totalAllMins = topicProgresses.Sum(p => p.TotalMinutes);
        int totalAllQ = topicProgresses.Sum(p => p.TotalCount);
        int totalAllCorrect = topicProgresses.Sum(p => p.CorrectCount);
        int totalAllIncorrect = topicProgresses.Sum(p => p.IncorrectCount);
        double wrongRatioTotal = examType == ExamType.Lgs ? 3.0 : 4.0;
        double totalAllNet = Math.Round(totalAllCorrect - (totalAllIncorrect / wrongRatioTotal), 2);
        double overallAcc = totalAllQ > 0 ? Math.Round((double)totalAllCorrect / totalAllQ * 100, 1) : 0;

        var weakest = topicProgresses
            .OrderBy(p => p.MasteryScore)
            .Take(4)
            .ToList();

        return new ExamSummaryResponse(
            examType,
            totalAllMins,
            totalAllQ,
            totalAllCorrect,
            totalAllIncorrect,
            totalAllNet,
            overallAcc,
            topicProgresses,
            weakest
        );
    }

    public async Task<ExamAnalyticsResponse> GetExamAnalyticsAsync(string userId, ExamType examType, string timeframe, CancellationToken cancellationToken = default)
    {
        var subjects = (await _examRepository.GetCurriculumAsync(examType, cancellationToken)).ToList();
        var examTopicIds = subjects.SelectMany(s => s.Topics).Select(t => t.Id).ToHashSet();
        var allSessions = (await _sessionRepository.GetAllAsync(userId, cancellationToken))
            .Where(s => s.ModuleType == ModuleType.Exam && examTopicIds.Contains(s.SubjectId))
            .ToList();

        var timeZoneId = await _timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);
        var now = PersonalHubTime.LocalNow(_timeProvider, timeZoneId);
        DateTime startDate = timeframe.ToLowerInvariant() switch
        {
            "daily" => now.Date.AddDays(-6),      // Son 7 gün
            "weekly" => now.Date.AddDays(-27),    // Son 4 hafta
            "monthly" => now.Date.AddMonths(-5),  // Son 6 ay
            "yearly" => now.Date.AddYears(-1),    // Son 1 yıl
            _ => now.Date.AddDays(-6)
        };

        var filteredSessions = allSessions.Where(s => PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId) >= startDate).ToList();
        double wrongRatio = examType == ExamType.Lgs ? 3.0 : 4.0;

        // Zaman çizelgesi gruplaması (daily, weekly, monthly, yearly)
        var timeline = new List<TimeframeStatDto>();

        if (timeframe.Equals("daily", StringComparison.OrdinalIgnoreCase))
        {
            for (int i = 6; i >= 0; i--)
            {
                var targetDate = now.Date.AddDays(-i);
                var daySessions = filteredSessions.Where(s => PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId) == targetDate).ToList();
                int dayCorrect = daySessions.Sum(s => s.CorrectCount ?? 0);
                int dayIncorrect = daySessions.Sum(s => s.IncorrectCount ?? 0);
                int dayTotalQ = daySessions.Sum(s => s.TotalCount ?? (s.CorrectCount ?? 0 + (s.IncorrectCount ?? 0)));
                int dayMins = daySessions.Sum(s => s.DurationMinutes);
                double net = Math.Round(dayCorrect - (dayIncorrect / wrongRatio), 2);

                string label = targetDate.ToString("ddd", new System.Globalization.CultureInfo("tr-TR"));
                timeline.Add(new TimeframeStatDto(label, targetDate.ToString("yyyy-MM-dd"), dayMins, dayTotalQ, dayCorrect, dayIncorrect, net));
            }
        }
        else if (timeframe.Equals("weekly", StringComparison.OrdinalIgnoreCase))
        {
            for (int i = 3; i >= 0; i--)
            {
                var weekStart = now.Date.AddDays(-((i + 1) * 7));
                var weekEnd = now.Date.AddDays(-(i * 7));
                var weekSessions = filteredSessions.Where(s => PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId) >= weekStart && PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId) < weekEnd).ToList();
                int weekCorrect = weekSessions.Sum(s => s.CorrectCount ?? 0);
                int weekIncorrect = weekSessions.Sum(s => s.IncorrectCount ?? 0);
                int weekTotalQ = weekSessions.Sum(s => s.TotalCount ?? (s.CorrectCount ?? 0 + (s.IncorrectCount ?? 0)));
                int weekMins = weekSessions.Sum(s => s.DurationMinutes);
                double net = Math.Round(weekCorrect - (weekIncorrect / wrongRatio), 2);

                string label = $"{4 - i}. Hafta";
                timeline.Add(new TimeframeStatDto(label, weekStart.ToString("yyyy-MM-dd"), weekMins, weekTotalQ, weekCorrect, weekIncorrect, net));
            }
        }
        else if (timeframe.Equals("monthly", StringComparison.OrdinalIgnoreCase))
        {
            for (int i = 5; i >= 0; i--)
            {
                var targetMonth = now.AddMonths(-i);
                var monthSessions = filteredSessions.Where(s =>
                {
                    var localDate = PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId);
                    return localDate.Year == targetMonth.Year && localDate.Month == targetMonth.Month;
                }).ToList();
                int monthCorrect = monthSessions.Sum(s => s.CorrectCount ?? 0);
                int monthIncorrect = monthSessions.Sum(s => s.IncorrectCount ?? 0);
                int monthTotalQ = monthSessions.Sum(s => s.TotalCount ?? (s.CorrectCount ?? 0 + (s.IncorrectCount ?? 0)));
                int monthMins = monthSessions.Sum(s => s.DurationMinutes);
                double net = Math.Round(monthCorrect - (monthIncorrect / wrongRatio), 2);

                string label = targetMonth.ToString("MMM", new System.Globalization.CultureInfo("tr-TR"));
                timeline.Add(new TimeframeStatDto(label, targetMonth.ToString("yyyy-MM"), monthMins, monthTotalQ, monthCorrect, monthIncorrect, net));
            }
        }
        else // yearly
        {
            for (int i = 11; i >= 0; i--)
            {
                var targetMonth = now.AddMonths(-i);
                var monthSessions = filteredSessions.Where(s =>
                {
                    var localDate = PersonalHubTime.LocalDate(s.CreatedAt, timeZoneId);
                    return localDate.Year == targetMonth.Year && localDate.Month == targetMonth.Month;
                }).ToList();
                int mCorrect = monthSessions.Sum(s => s.CorrectCount ?? 0);
                int mIncorrect = monthSessions.Sum(s => s.IncorrectCount ?? 0);
                int mTotalQ = monthSessions.Sum(s => s.TotalCount ?? (s.CorrectCount ?? 0 + (s.IncorrectCount ?? 0)));
                int mMins = monthSessions.Sum(s => s.DurationMinutes);
                double net = Math.Round(mCorrect - (mIncorrect / wrongRatio), 2);

                string label = targetMonth.ToString("MMM", new System.Globalization.CultureInfo("tr-TR"));
                timeline.Add(new TimeframeStatDto(label, targetMonth.ToString("yyyy-MM"), mMins, mTotalQ, mCorrect, mIncorrect, net));
            }
        }

        int totalMins = filteredSessions.Sum(s => s.DurationMinutes);
        int totalCorrect = filteredSessions.Sum(s => s.CorrectCount ?? 0);
        int totalIncorrect = filteredSessions.Sum(s => s.IncorrectCount ?? 0);
        int totalQ = filteredSessions.Sum(s => s.TotalCount ?? (s.CorrectCount ?? 0 + (s.IncorrectCount ?? 0)));
        double totalNet = Math.Round(totalCorrect - (totalIncorrect / wrongRatio), 2);
        double accuracy = totalQ > 0 ? Math.Round((double)totalCorrect / totalQ * 100, 1) : 0;

        // Ders bazında net dağılımı
        var subjectBreakdowns = new List<ExamProgressDto>();
        foreach (var sub in subjects)
        {
            var subTopicIds = sub.Topics.Select(t => t.Id).ToHashSet();
            var subSessions = filteredSessions.Where(s => subTopicIds.Contains(s.SubjectId)).ToList();
            int sMins = subSessions.Sum(s => s.DurationMinutes);
            int sCorrect = subSessions.Sum(s => s.CorrectCount ?? 0);
            int sIncorrect = subSessions.Sum(s => s.IncorrectCount ?? 0);
            int sTotalQ = subSessions.Sum(s => s.TotalCount ?? (s.CorrectCount ?? 0 + (s.IncorrectCount ?? 0)));
            double sNet = Math.Round(sCorrect - (sIncorrect / wrongRatio), 2);
            double sAcc = sTotalQ > 0 ? Math.Round((double)sCorrect / sTotalQ * 100, 1) : 0;

            subjectBreakdowns.Add(new ExamProgressDto(
                sub.Id,
                sub.Name,
                string.Empty,
                sub.Name,
                sMins,
                subSessions.Count,
                sCorrect,
                sIncorrect,
                sTotalQ,
                sNet,
                sAcc,
                0,
                null
            ));
        }

        return new ExamAnalyticsResponse(
            examType,
            timeframe,
            totalMins,
            totalQ,
            totalCorrect,
            totalIncorrect,
            totalNet,
            accuracy,
            timeline,
            subjectBreakdowns
        );
    }

    public async Task<ExamSubject> AddSubjectAsync(ExamType examType, string name, string icon, CancellationToken cancellationToken = default)
    {
        var subject = new ExamSubject
        {
            Id = $"{examType.ToString().ToLower()}_{Guid.NewGuid().ToString("N")[..6]}",
            ExamType = examType,
            Name = name,
            Icon = string.IsNullOrWhiteSpace(icon) ? "book" : icon,
            Topics = new()
        };
        await _examRepository.AddSubjectAsync(subject, cancellationToken);
        return subject;
    }

    public async Task<ExamSubject> UpdateSubjectAsync(string subjectId, string name, string icon, CancellationToken cancellationToken = default)
    {
        var existing = await _examRepository.GetSubjectByIdAsync(subjectId, cancellationToken)
            ?? throw new KeyNotFoundException($"Subject not found: {subjectId}");

        existing.Name = name;
        if (!string.IsNullOrWhiteSpace(icon)) existing.Icon = icon;

        await _examRepository.UpdateSubjectAsync(existing, cancellationToken);
        return existing;
    }

    public async Task DeleteSubjectAsync(string subjectId, CancellationToken cancellationToken = default)
    {
        await _examRepository.DeleteSubjectAsync(subjectId, cancellationToken);
    }

    public async Task<ExamTopic> AddTopicAsync(string subjectId, string name, int order, CancellationToken cancellationToken = default)
    {
        var topic = new ExamTopic
        {
            Id = $"top_{Guid.NewGuid().ToString("N")[..8]}",
            Name = name,
            Order = order
        };
        await _examRepository.AddTopicAsync(subjectId, topic, cancellationToken);
        return topic;
    }

    public async Task<ExamTopic> UpdateTopicAsync(string subjectId, string topicId, string name, int order, CancellationToken cancellationToken = default)
    {
        var topic = new ExamTopic
        {
            Id = topicId,
            Name = name,
            Order = order
        };
        await _examRepository.UpdateTopicAsync(subjectId, topic, cancellationToken);
        return topic;
    }

    public async Task DeleteTopicAsync(string subjectId, string topicId, CancellationToken cancellationToken = default)
    {
        await _examRepository.DeleteTopicAsync(subjectId, topicId, cancellationToken);
    }
}
