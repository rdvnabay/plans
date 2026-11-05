using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Books.Application.Commands.DeleteReadingSession;

public sealed record DeleteReadingSessionCommand(
    string UserId,
    Guid BookId,
    Guid SessionId) : ICommand;
