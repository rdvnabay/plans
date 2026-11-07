using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Exams.Application.Commands.AddTopic;

public sealed record AddExamTopicCommand(Guid SubjectId, string UserId, string Name, int Order) : ICommand<AddExamTopicResult>;
