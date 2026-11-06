using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetPrayerTracking;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed record GetPrayerTrackingRequest(DateOnly From, DateOnly To);

internal sealed class GetPrayerTrackingEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/prayer-tracking", HandleAsync)
            .WithTags("Islam - Prayer Tracking");
    }

    private static async Task<IResult> HandleAsync(
        [AsParameters] GetPrayerTrackingRequest request,
        IQueryHandler<GetPrayerTrackingQuery, IReadOnlyList<PrayerTrackingDayDto>> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new GetPrayerTrackingQuery(currentUser.Id, request.From, request.To), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
