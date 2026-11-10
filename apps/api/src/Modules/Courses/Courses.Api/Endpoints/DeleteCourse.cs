using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Courses.Application.Commands.DeleteCourse;

namespace PersonalHub.Modules.Courses.Api.Endpoints;

internal sealed class DeleteCourseEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        ICommandHandler<DeleteCourseCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteCourseCommand(currentUser.Id, id), cancellationToken);
        return TypedResults.NoContent();
    }
}
