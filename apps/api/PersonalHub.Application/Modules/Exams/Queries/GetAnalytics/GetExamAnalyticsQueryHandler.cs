using System.Globalization;
using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Application.Modules.Exams.Contracts;
using PersonalHub.Application.Time;
using PersonalHub.Domain.Exams;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Exams.Queries.GetAnalytics;

public sealed class GetExamAnalyticsQueryHandler(
    IExamRepository exams,
    IStudySessionRepository sessions,
    TimeProvider timeProvider,
    IUserTimeZoneProvider timeZoneProvider)
{
    public async Task<ExamAnalyticsResponse> HandleAsync(GetExamAnalyticsQuery query, CancellationToken cancellationToken = default)
    {
        var timeframe = NormalizeTimeframe(query.Timeframe);
        var subjects = await exams.GetCurriculumAsync(query.ExamType, query.UserId, cancellationToken);
        var topicIds = subjects.SelectMany(subject => subject.Topics).Select(topic => topic.Id).ToHashSet(StringComparer.Ordinal);
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var now = PersonalHubTime.LocalNow(timeProvider, timeZoneId);
        var startDate = timeframe switch
        {
            "weekly" => now.Date.AddDays(-28),
            "monthly" => now.Date.AddMonths(-5),
            "yearly" => now.Date.AddMonths(-11),
            _ => now.Date.AddDays(-6)
        };
        var sinceUtc = PersonalHubTime.LocalStartOfDayUtc(startDate, timeZoneId);
        var selectedSessions = (await sessions.GetByModuleSinceAsync(
                query.UserId,
                ModuleType.Exam,
                sinceUtc,
                cancellationToken))
            .Where(session => topicIds.Contains(session.SubjectId))
            .ToList();
        var wrongRatio = query.ExamType == ExamType.Lgs ? 3d : 4d;
        var timeline = BuildTimeline(timeframe, now, selectedSessions, timeZoneId, wrongRatio);
        var totalMinutes = selectedSessions.Sum(session => session.DurationMinutes);
        var totalCorrect = selectedSessions.Sum(session => session.CorrectCount ?? 0);
        var totalIncorrect = selectedSessions.Sum(session => session.IncorrectCount ?? 0);
        var totalQuestions = selectedSessions.Sum(QuestionCount);
        var accuracy = totalQuestions > 0 ? Math.Round((double)totalCorrect / totalQuestions * 100, 1) : 0;
        var subjectBreakdown = subjects.Select(subject =>
        {
            var subjectTopicIds = subject.Topics.Select(topic => topic.Id).ToHashSet(StringComparer.Ordinal);
            var subjectSessions = selectedSessions.Where(session => subjectTopicIds.Contains(session.SubjectId)).ToList();
            var correct = subjectSessions.Sum(session => session.CorrectCount ?? 0);
            var incorrect = subjectSessions.Sum(session => session.IncorrectCount ?? 0);
            var questions = subjectSessions.Sum(QuestionCount);
            var subjectAccuracy = questions > 0 ? Math.Round((double)correct / questions * 100, 1) : 0;
            return new ExamProgressDto(subject.Id, subject.Name, string.Empty, subject.Name,
                subjectSessions.Sum(session => session.DurationMinutes), subjectSessions.Count, correct, incorrect,
                questions, Math.Round(correct - incorrect / wrongRatio, 2), subjectAccuracy, 0, null);
        }).ToList();

        return new ExamAnalyticsResponse(query.ExamType, timeframe, totalMinutes, totalQuestions, totalCorrect,
            totalIncorrect, Math.Round(totalCorrect - totalIncorrect / wrongRatio, 2), accuracy, timeline, subjectBreakdown);
    }

    private static string NormalizeTimeframe(string timeframe) => timeframe?.ToLowerInvariant() switch
    {
        "weekly" => "weekly",
        "monthly" => "monthly",
        "yearly" => "yearly",
        _ => "daily"
    };

    private static List<TimeframeStatDto> BuildTimeline(string timeframe, DateTime now, IReadOnlyList<StudySession> sessions, string timeZoneId, double wrongRatio)
    {
        var periods = new List<(string Label, string Key, DateTime Start, DateTime End)>();
        if (timeframe == "daily")
        {
            for (var offset = 6; offset >= 0; offset--)
            {
                var date = now.Date.AddDays(-offset);
                periods.Add((date.ToString("ddd", CultureInfo.GetCultureInfo("tr-TR")), date.ToString("yyyy-MM-dd"), date, date.AddDays(1)));
            }
        }
        else if (timeframe == "weekly")
        {
            for (var offset = 3; offset >= 0; offset--)
            {
                var start = now.Date.AddDays(-((offset + 1) * 7));
                var end = now.Date.AddDays(-(offset * 7));
                periods.Add(($"{4 - offset}. Hafta", start.ToString("yyyy-MM-dd"), start, end));
            }
        }
        else
        {
            var count = timeframe == "monthly" ? 6 : 12;
            for (var offset = count - 1; offset >= 0; offset--)
            {
                var start = new DateTime(now.Year, now.Month, 1).AddMonths(-offset);
                var key = timeframe == "monthly" ? start.ToString("yyyy-MM") : start.ToString("yyyy-MM");
                periods.Add((start.ToString("MMM", CultureInfo.GetCultureInfo("tr-TR")), key, start, start.AddMonths(1)));
            }
        }

        return periods.Select(period =>
        {
            var bucket = sessions.Where(session =>
            {
                var localDate = PersonalHubTime.LocalDate(session.CreatedAt, timeZoneId);
                return localDate >= period.Start && localDate < period.End;
            }).ToList();
            var correct = bucket.Sum(session => session.CorrectCount ?? 0);
            var incorrect = bucket.Sum(session => session.IncorrectCount ?? 0);
            return new TimeframeStatDto(period.Label, period.Key, bucket.Sum(session => session.DurationMinutes),
                bucket.Sum(QuestionCount), correct, incorrect, Math.Round(correct - incorrect / wrongRatio, 2));
        }).ToList();
    }

    private static int QuestionCount(StudySession session) =>
        session.TotalCount ?? ((session.CorrectCount ?? 0) + (session.IncorrectCount ?? 0) + (session.EmptyCount ?? 0));
}
