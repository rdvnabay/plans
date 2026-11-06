using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;

public sealed record RecordQuranReadingProgressCommand(
    string UserId,
    DateOnly Date,
    int LastPage) : ICommand<QuranReadingProgressDayDto>;
