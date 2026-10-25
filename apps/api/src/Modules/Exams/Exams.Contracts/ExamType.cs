namespace PersonalHub.Modules.Exams.Contracts;

public enum ExamType
{
    Tyt = 1,
    Ayt = 2,
    Kpss = 3,
    Lgs = 4
}

public enum MockExamScope
{
    Subject = 1,
    Topic = 2,
    FullExam = 3
}

public sealed record ExamSubjectDto(string Id, ExamType ExamType, string Name, string Icon, List<ExamTopicResponse> Topics);
