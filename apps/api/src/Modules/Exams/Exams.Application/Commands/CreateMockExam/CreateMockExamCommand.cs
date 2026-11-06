using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Contracts;

namespace PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;

public sealed record CreateMockExamCommand(string UserId, CreateMockExamInput Request) : ICommand<MockExamDto>;
