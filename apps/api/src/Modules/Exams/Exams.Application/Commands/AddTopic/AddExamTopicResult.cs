using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Commands.AddTopic;

public sealed record AddExamTopicResult(ExamType ExamType, ExamTopicResponse Topic);
