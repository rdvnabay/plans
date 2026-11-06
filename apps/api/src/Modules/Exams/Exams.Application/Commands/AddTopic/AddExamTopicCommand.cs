using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Exams.Application.Commands.AddTopic;

public sealed record AddExamTopicCommand(string SubjectId, string UserId, string Name, int Order) : ICommand<AddExamTopicResult>;
