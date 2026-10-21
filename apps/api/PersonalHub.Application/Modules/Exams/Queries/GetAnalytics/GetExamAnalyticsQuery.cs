using PersonalHub.Application.Time;
using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Queries.GetAnalytics;

public sealed record GetExamAnalyticsQuery(string UserId, ExamType ExamType, AnalyticsTimeframe Timeframe);
