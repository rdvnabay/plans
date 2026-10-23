namespace PersonalHub.Application.Modules.Exams.Contracts;

public sealed record ExamTopicResponse(string Id, string Name, int Order, bool IsPersonal);
