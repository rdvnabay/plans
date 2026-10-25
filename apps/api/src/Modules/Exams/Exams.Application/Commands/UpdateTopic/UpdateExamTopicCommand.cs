namespace PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;

public sealed record UpdateExamTopicCommand(string SubjectId, string TopicId, string UserId, bool CanManageSharedTopics, string Name, int Order);
