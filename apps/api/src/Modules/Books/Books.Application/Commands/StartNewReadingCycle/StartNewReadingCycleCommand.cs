namespace PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;

public sealed record StartNewReadingCycleCommand(string UserId, Guid BookId);
