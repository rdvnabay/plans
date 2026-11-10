using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Courses.Application.Commands.UpsertSlot;

namespace PersonalHub.Modules.Courses.Api.Endpoints;

internal sealed record UpsertCourseSlotRequest(
    Guid CourseId,
    int DayOfWeek,
    int PeriodIndex);

internal sealed class UpsertCourseSlotEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/slots", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        UpsertCourseSlotRequest request,
        ICommandHandler<UpsertCourseSlotCommand, CourseSlotDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new UpsertCourseSlotCommand(
            currentUser.Id,
            request.CourseId,
            request.DayOfWeek,
            request.PeriodIndex);

        var slot = await handler.HandleAsync(command, cancellationToken);
        return TypedResults.Ok(new { data = slot });
    }
}
