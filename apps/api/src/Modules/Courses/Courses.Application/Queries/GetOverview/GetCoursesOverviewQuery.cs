using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Courses.Application.Contracts;

namespace PersonalHub.Modules.Courses.Application.Queries.GetOverview;

public sealed record GetCoursesOverviewQuery(string UserId) : IQuery<CoursesOverviewDto>;
