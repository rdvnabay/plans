namespace PersonalHub.Application.Modules.Exams.Commands.UpdateTopic;

public sealed record UpdateExamTopicCommand(string SubjectId, string TopicId, string Name, int Order);
