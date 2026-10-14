using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Exams.Queries.GetCurriculum;

public sealed record GetExamCurriculumQuery(ExamType ExamType, string UserId);
