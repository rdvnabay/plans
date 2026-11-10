using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Courses.Api.Contracts;
using PersonalHub.Modules.Courses.Application.Commands.UpdateSettings;

namespace PersonalHub.Modules.Courses.Api.Endpoints;

internal sealed record UpdateCourseSettingsRequest(
    CourseEducationLevel EducationLevel,
    string DayStartTime,
    int LessonDurationMinutes,
    int BreakDurationMinutes,
    int LunchDurationMinutes,
    int LunchAfterPeriod,
    int TotalPeriods);

internal sealed class UpdateCourseSettingsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/settings", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        UpdateCourseSettingsRequest request,
        ICommandHandler<UpdateCourseSettingsCommand, CourseSettingsDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new UpdateCourseSettingsCommand(
            currentUser.Id,
            (int)request.EducationLevel,
            request.DayStartTime,
            request.LessonDurationMinutes,
            request.BreakDurationMinutes,
            request.LunchDurationMinutes,
            request.LunchAfterPeriod,
            request.TotalPeriods);

        var settings = await handler.HandleAsync(command, cancellationToken);
        return TypedResults.Ok(new { data = settings });
    }
}
