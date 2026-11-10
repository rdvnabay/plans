using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Courses.Application.Commands.CreateCourse;

namespace PersonalHub.Modules.Courses.Api.Endpoints;

internal sealed record CreateCourseRequest(
    string Name,
    string? Teacher,
    string? Room,
    string Color);

internal sealed class CreateCourseEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        CreateCourseRequest request,
        ICommandHandler<CreateCourseCommand, CourseDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new CreateCourseCommand(
            currentUser.Id,
            request.Name,
            request.Teacher,
            request.Room,
            request.Color);

        var course = await handler.HandleAsync(command, cancellationToken);
        return TypedResults.CreatedAtRoute(new { data = course }, CoursesEndpoints.GetOverviewRouteName);
    }
}
