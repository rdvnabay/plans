using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Queries.GetSummary;

public sealed record GetExamSummaryQuery(string UserId, ExamType ExamType);
