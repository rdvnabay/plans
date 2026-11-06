using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteTopic;

public sealed record DeleteExamTopicCommand(
    string SubjectId,
    string TopicId,
    string UserId,
    bool CanManageSharedTopics) : ICommand;
