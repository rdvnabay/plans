using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Queries.GetAnalytics;

public sealed record GetExamAnalyticsQuery(
    string UserId,
    ExamType ExamType,
    AnalyticsTimeframe Timeframe) : IQuery<ExamAnalyticsResponse>;
