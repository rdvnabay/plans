using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Courses.Application.Commands.DeleteSlot;

namespace PersonalHub.Modules.Courses.Api.Endpoints;

internal sealed class DeleteCourseSlotEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/slots/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        ICommandHandler<DeleteCourseSlotCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteCourseSlotCommand(currentUser.Id, id), cancellationToken);
        return TypedResults.NoContent();
    }
}
