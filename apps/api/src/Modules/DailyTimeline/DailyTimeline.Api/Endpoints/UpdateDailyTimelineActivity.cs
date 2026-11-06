using PersonalHub.Modules.DailyTimeline.Application.Commands.UpdateDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints;

internal sealed class UpdateDailyTimelineActivityEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/{date}/activities/{activityId:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        DateOnly date,
        Guid activityId,
        SaveDailyTimelineActivityRequest request,
        ICommandHandler<UpdateDailyTimelineActivityCommand, DailyTimelineDayDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await handler.HandleAsync(
            new UpdateDailyTimelineActivityCommand(
                currentUser.Id,
                date,
                activityId,
                request.Title,
                request.Type,
                request.Start,
                request.End,
                request.Note,
                request.LinkedBookId,
                request.LinkedBookTitle,
                request.SourceRecordId,
                request.SourceModuleKey,
                request.SourceLabel,
                request.ExamType,
                request.TargetUnit,
                request.TargetValue,
                request.Status,
                request.PagesRead,
                request.Category),
            cancellationToken);

        return TypedResults.Ok(new { data = day });
    }
}
