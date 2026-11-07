using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Mapping;

public static class MockExamDtoFactory
{
    // Total net is rounded again here: exams saved before the rounding rule keep floating-point residue in the column.
    public static MockExamDto From(MockExam exam) => new(exam.Id.Value, ExamMappings.ToContract(exam.ExamType), ExamMappings.ToContract(exam.Scope), exam.Title,
        exam.TakenAt, exam.DurationMinutes, exam.Results.Sum(result => result.TotalCount),
        exam.Results.Sum(result => result.CorrectCount), exam.Results.Sum(result => result.IncorrectCount),
        exam.Results.Sum(result => result.EmptyCount), ExamNetRule.Round(exam.TotalNet), exam.Notes, exam.StudyNotes,
        exam.ReviewTopics,
        exam.Results.Select(result => new MockExamResultDto(result.Id.Value, result.SubjectId.Value, result.SubjectName,
            result.TopicId?.Value, result.TopicName, result.CorrectCount, result.IncorrectCount, result.EmptyCount,
            result.TotalCount, result.NetScore, result.DurationMinutes, result.Notes)).ToList());
}
