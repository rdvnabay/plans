namespace PersonalHub.Application.Modules.Exams.Commands.AddTopic;

public sealed record AddExamTopicCommand(string SubjectId, string Name, int Order);
