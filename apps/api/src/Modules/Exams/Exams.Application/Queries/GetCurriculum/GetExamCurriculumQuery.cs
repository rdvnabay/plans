using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Queries.GetCurriculum;

public sealed record GetExamCurriculumQuery(ExamType ExamType, string UserId) : IQuery<IReadOnlyList<ExamSubjectDto>>;
