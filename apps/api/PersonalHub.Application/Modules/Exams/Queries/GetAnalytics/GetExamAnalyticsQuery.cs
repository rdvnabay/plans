using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Exams.Queries.GetAnalytics;

public sealed record GetExamAnalyticsQuery(string UserId, ExamType ExamType, string Timeframe);
