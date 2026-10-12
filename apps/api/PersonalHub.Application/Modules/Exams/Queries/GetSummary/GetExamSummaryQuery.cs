using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Exams.Queries.GetSummary;

public sealed record GetExamSummaryQuery(string UserId, ExamType ExamType);
