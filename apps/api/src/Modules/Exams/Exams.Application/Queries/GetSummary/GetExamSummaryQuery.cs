using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Queries.GetSummary;

public sealed record GetExamSummaryQuery(string UserId, ExamType ExamType) : IQuery<ExamSummaryResponse>;
