using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingStart;

public sealed record GetQuranReadingStartQuery(string UserId, DateOnly Date) : IQuery<QuranReadingStartDto>;
