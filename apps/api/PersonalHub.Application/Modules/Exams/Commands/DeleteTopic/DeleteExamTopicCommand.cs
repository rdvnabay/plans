namespace PersonalHub.Application.Modules.Exams.Commands.DeleteTopic;

public sealed record DeleteExamTopicCommand(string SubjectId, string TopicId, string UserId, bool CanManageSharedTopics);
