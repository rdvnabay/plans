using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Courses.Application.Commands.UpdateCourse;

namespace PersonalHub.Modules.Courses.Api.Endpoints;

internal sealed record UpdateCourseRequest(
    string Name,
    string? Teacher,
    string? Room,
    string Color);

internal sealed class UpdateCourseEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        UpdateCourseRequest request,
        ICommandHandler<UpdateCourseCommand, CourseDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new UpdateCourseCommand(
            currentUser.Id,
            id,
            request.Name,
            request.Teacher,
            request.Room,
            request.Color);

        var course = await handler.HandleAsync(command, cancellationToken);
        return TypedResults.Ok(new { data = course });
    }
}
