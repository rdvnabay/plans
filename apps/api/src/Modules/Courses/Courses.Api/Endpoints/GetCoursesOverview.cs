using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Courses.Application.Queries.GetOverview;

namespace PersonalHub.Modules.Courses.Api.Endpoints;

internal sealed class GetCoursesOverviewEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("", HandleAsync)
            .WithName(CoursesEndpoints.GetOverviewRouteName);
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetCoursesOverviewQuery, CoursesOverviewDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var overview = await handler.HandleAsync(
            new GetCoursesOverviewQuery(currentUser.Id),
            cancellationToken);

        return TypedResults.Ok(new { data = overview });
    }
}
