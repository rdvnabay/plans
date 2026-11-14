using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Internal;

internal sealed record ExamGoalProgressContext(
    IReadOnlyList<ExamSubject> Curriculum,
    IReadOnlyList<ExamStudySession> Sessions,
    IReadOnlyList<MockExam> MockExams,
    string TimeZoneId,
    DateTime LocalNow);
