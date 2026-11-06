using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Application.Queries.GetTechRoadmapSummary;

public sealed record GetTechRoadmapSummaryQuery(string UserId) : IQuery<TechRoadmapSummaryDto>;
