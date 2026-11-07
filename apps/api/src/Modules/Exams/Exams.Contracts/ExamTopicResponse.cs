namespace PersonalHub.Modules.Exams.Contracts;

public sealed record ExamTopicResponse(Guid Id, string Name, int Order, bool IsPersonal);
