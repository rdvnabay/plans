using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Languages.Application.Commands.RecordSession;

public sealed record RecordLanguageSessionCommand(
    string UserId,
    string LanguageCode,
    int DurationMinutes,
    string ActivityType,
    string? Notes,
    DateTimeOffset? SessionDate = null,
    Guid? PlanBlockId = null) : ICommand<Guid>;
