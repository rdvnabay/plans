using PersonalHub.Modules.DailyTimeline.Application.Commands.AddDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints;

internal sealed class AddDailyTimelineActivityEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/{date}/activities", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        DateOnly date,
        SaveDailyTimelineActivityRequest request,
        ICommandHandler<AddDailyTimelineActivityCommand, AddDailyTimelineActivityResult> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new AddDailyTimelineActivityCommand(
                currentUser.Id,
                date,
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

        return TypedResults.Created(
            $"/api/v1/daily-timeline/{date:yyyy-MM-dd}",
            new { data = new { activityId = result.ActivityId, day = result.Day } });
    }
}
