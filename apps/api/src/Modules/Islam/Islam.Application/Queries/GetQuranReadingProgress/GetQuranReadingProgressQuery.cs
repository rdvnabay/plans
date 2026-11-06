using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingProgress;

public sealed record GetQuranReadingProgressQuery(string UserId) : IQuery<QuranReadingProgressDto>;
