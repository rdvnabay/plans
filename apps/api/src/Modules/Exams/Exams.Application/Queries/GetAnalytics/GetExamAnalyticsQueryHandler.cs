using System.Globalization;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Application.Time;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Queries.GetAnalytics;

internal sealed class GetExamAnalyticsQueryHandler(
    IExamRepository exams,
    IExamStudySessionReader sessions,
    TimeProvider timeProvider,
    IExamTimeZoneProvider timeZoneProvider) : IQueryHandler<GetExamAnalyticsQuery, ExamAnalyticsResponse>
{
    public async Task<ExamAnalyticsResponse> HandleAsync(
        GetExamAnalyticsQuery query,
        CancellationToken cancellationToken = default)
    {
        var timeframe = query.Timeframe;
        var examType = ExamMappings.ToDomain(query.ExamType);
        var subjects = await exams.GetCurriculumAsync(examType, query.UserId, cancellationToken);
        var topicIds = subjects.SelectMany(subject => subject.Topics).Select(topic => topic.Id.ToString()).ToHashSet(StringComparer.Ordinal);
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var now = ExamsTime.LocalNow(timeProvider, timeZoneId);
        var startDate = timeframe switch
        {
            AnalyticsTimeframe.Weekly => now.Date.AddDays(-28),
            AnalyticsTimeframe.Monthly => now.Date.AddMonths(-5),
            AnalyticsTimeframe.Yearly => now.Date.AddMonths(-11),
            _ => now.Date.AddDays(-6)
        };
        var sinceUtc = ExamsTime.LocalStartOfDayUtc(startDate, timeZoneId);
        var selectedSessions = (await sessions.GetExamSessionsSinceAsync(
                query.UserId,
                sinceUtc,
                cancellationToken))
            .Where(session => topicIds.Contains(session.SubjectId))
            .ToList();
        var timeline = BuildTimeline(timeframe, now, selectedSessions, timeZoneId, examType);
        var totalMinutes = selectedSessions.Sum(session => session.DurationMinutes);
        var totalCorrect = selectedSessions.Sum(session => session.CorrectCount ?? 0);
        var totalIncorrect = selectedSessions.Sum(session => session.IncorrectCount ?? 0);
        var totalQuestions = selectedSessions.Sum(QuestionCount);
        var accuracy = totalQuestions > 0 ? Math.Round((double)totalCorrect / totalQuestions * 100, 1) : 0;
        var subjectBreakdown = subjects.Select(subject =>
        {
            var subjectTopicIds = subject.Topics.Select(topic => topic.Id.ToString()).ToHashSet(StringComparer.Ordinal);
            var subjectSessions = selectedSessions.Where(session => subjectTopicIds.Contains(session.SubjectId)).ToList();
            var correct = subjectSessions.Sum(session => session.CorrectCount ?? 0);
            var incorrect = subjectSessions.Sum(session => session.IncorrectCount ?? 0);
            var questions = subjectSessions.Sum(QuestionCount);
            var subjectAccuracy = questions > 0 ? Math.Round((double)correct / questions * 100, 1) : 0;
            return new ExamProgressDto(
                subject.Id.Value,
                subject.Name,
                Guid.Empty,
                subject.Name,
                subjectSessions.Sum(session => session.DurationMinutes),
                subjectSessions.Count,
                correct,
                incorrect,
                questions,
                ExamNetRule.Calculate(examType, correct, incorrect),
                subjectAccuracy,
                0,
                null);
        }).ToList();

        return new ExamAnalyticsResponse(
            query.ExamType,
            timeframe.ToValue(),
            totalMinutes,
            totalQuestions,
            totalCorrect,
            totalIncorrect,
            ExamNetRule.Calculate(examType, totalCorrect, totalIncorrect),
            accuracy,
            timeline,
            subjectBreakdown);
    }

    private static List<TimeframeStatDto> BuildTimeline(
        AnalyticsTimeframe timeframe,
        DateTime now,
        IReadOnlyList<ExamStudySession> sessions,
        string timeZoneId,
        ExamType examType)
    {
        var periods = new List<(string Label, string Key, DateTime Start, DateTime End)>();
        if (timeframe == AnalyticsTimeframe.Daily)
        {
            for (var offset = 6; offset >= 0; offset--)
            {
                var date = now.Date.AddDays(-offset);
                periods.Add((date.ToString("ddd", CultureInfo.GetCultureInfo("tr-TR")), date.ToString("yyyy-MM-dd"), date, date.AddDays(1)));
            }
        }
        else if (timeframe == AnalyticsTimeframe.Weekly)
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
            var count = timeframe == AnalyticsTimeframe.Monthly ? 6 : 12;
            for (var offset = count - 1; offset >= 0; offset--)
            {
                var start = new DateTime(now.Year, now.Month, 1).AddMonths(-offset);
                periods.Add((start.ToString("MMM", CultureInfo.GetCultureInfo("tr-TR")), start.ToString("yyyy-MM"), start, start.AddMonths(1)));
            }
        }

        return periods.Select(period =>
        {
            var bucket = sessions.Where(session =>
            {
                var localDate = ExamsTime.LocalDate(session.CreatedAt, timeZoneId);
                return localDate >= period.Start && localDate < period.End;
            }).ToList();
            var correct = bucket.Sum(session => session.CorrectCount ?? 0);
            var incorrect = bucket.Sum(session => session.IncorrectCount ?? 0);
            return new TimeframeStatDto(
                period.Label,
                period.Key,
                bucket.Sum(session => session.DurationMinutes),
                bucket.Sum(QuestionCount),
                correct,
                incorrect,
                ExamNetRule.Calculate(examType, correct, incorrect));
        }).ToList();
    }

    private static int QuestionCount(ExamStudySession session) =>
        session.TotalCount ?? ((session.CorrectCount ?? 0) + (session.IncorrectCount ?? 0) + (session.EmptyCount ?? 0));
}
