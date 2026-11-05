using PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed record UpsertPrayerTrackingEndpointRequest(
    DateOnly Date,
    bool FajrSunnahBefore, bool FajrFard,
    bool DhuhrSunnahBefore, bool DhuhrFard, bool DhuhrSunnahAfter,
    bool AsrSunnahBefore, bool AsrFard,
    bool MaghribFard, bool MaghribSunnahAfter,
    bool IshaSunnahBefore, bool IshaFard, bool IshaSunnahAfter, bool IshaWitr);

internal sealed class UpsertPrayerTrackingEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/prayer-tracking", HandleAsync)
            .WithTags("Islam - Prayer Tracking");
    }

    private static async Task<IResult> HandleAsync(
        UpsertPrayerTrackingEndpointRequest request,
        UpsertPrayerTrackingCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var commandRequest = new UpsertPrayerTrackingRequest(
            request.Date,
            request.FajrSunnahBefore, request.FajrFard,
            request.DhuhrSunnahBefore, request.DhuhrFard, request.DhuhrSunnahAfter,
            request.AsrSunnahBefore, request.AsrFard,
            request.MaghribFard, request.MaghribSunnahAfter,
            request.IshaSunnahBefore, request.IshaFard, request.IshaSunnahAfter, request.IshaWitr);

        var result = await handler.HandleAsync(new UpsertPrayerTrackingCommand(currentUser.Id, commandRequest), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
