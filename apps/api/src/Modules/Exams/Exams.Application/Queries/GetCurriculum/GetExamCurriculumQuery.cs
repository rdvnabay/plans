using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Queries.GetCurriculum;

public sealed record GetExamCurriculumQuery(ExamType ExamType, string UserId);
