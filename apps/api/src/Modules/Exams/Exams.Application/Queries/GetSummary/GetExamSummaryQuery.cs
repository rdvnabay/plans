using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Queries.GetSummary;

public sealed record GetExamSummaryQuery(string UserId, ExamType ExamType);
