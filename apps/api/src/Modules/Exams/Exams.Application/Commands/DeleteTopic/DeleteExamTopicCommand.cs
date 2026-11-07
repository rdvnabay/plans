using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteTopic;

public sealed record DeleteExamTopicCommand(
    Guid SubjectId,
    Guid TopicId,
    string UserId,
    bool CanManageSharedTopics) : ICommand;
