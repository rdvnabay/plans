using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Queries.GetLibrarySummary;

public sealed record GetLibrarySummaryQuery(string UserId) : IQuery<LibrarySummaryDto>;
