namespace PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;

internal sealed record StartNewReadingCycleCommand(string UserId, Guid BookId);
