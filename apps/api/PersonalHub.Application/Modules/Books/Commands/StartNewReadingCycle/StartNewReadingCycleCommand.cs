namespace PersonalHub.Application.Modules.Books.Commands.StartNewReadingCycle;

public sealed record StartNewReadingCycleCommand(string UserId, Guid BookId);
