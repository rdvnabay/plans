using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Modules.Courses.Api.Endpoints;

public static class CoursesEndpoints
{
    public const string GetOverviewRouteName = "GetCoursesOverview";

    public static IEndpointRouteBuilder MapCoursesEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/v1/courses")
            .WithTags("Courses")
            .RequireAuthorization();
        group.AddEndpointFilter<RequestValidationEndpointFilter>();
        group.MapEndpoints(typeof(CoursesEndpoints).Assembly);

        return endpoints;
    }
}
