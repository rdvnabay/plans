using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Islam.Application.Commands.DeleteQuranReadingProgress;

public sealed record DeleteQuranReadingProgressCommand(string UserId, Guid ReadingId) : ICommand;
