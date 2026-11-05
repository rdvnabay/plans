using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;

public sealed record StartNewReadingCycleCommand(string UserId, Guid BookId) : ICommand<Guid>;
