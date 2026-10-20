using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Queries.GetMockExams;

public sealed record GetMockExamsQuery(string UserId, ExamType ExamType);
