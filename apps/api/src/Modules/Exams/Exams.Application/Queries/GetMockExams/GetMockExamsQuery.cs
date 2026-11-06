using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Queries.GetMockExams;

public sealed record GetMockExamsQuery(string UserId, ExamType ExamType) : IQuery<IReadOnlyList<MockExamDto>>;
