using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Queries.GetQuranReading;

public sealed record GetQuranReadingQuery(
    string UserId,
    DateOnly From,
    DateOnly To) : IQuery<IReadOnlyList<QuranReadingProgressDayDto>>;
