using PersonalHub.Modules.Exams.Application.Time;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Queries.GetAnalytics;

public sealed record GetExamAnalyticsQuery(string UserId, ExamType ExamType, AnalyticsTimeframe Timeframe);
