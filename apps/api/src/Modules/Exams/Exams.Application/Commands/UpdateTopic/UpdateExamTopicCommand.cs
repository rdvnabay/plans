using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;

public sealed record UpdateExamTopicCommand(
    Guid SubjectId,
    Guid TopicId,
    string UserId,
    bool CanManageSharedTopics,
    string Name,
    int Order) : ICommand<ExamTopicResponse>;
