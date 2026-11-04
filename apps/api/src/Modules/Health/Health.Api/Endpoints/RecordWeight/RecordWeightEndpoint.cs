using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Health.Application.Commands.RecordWeight;

namespace PersonalHub.Modules.Health.Api.Endpoints.RecordWeight;

internal static class RecordWeightEndpoint
{
    internal static async Task<IResult> HandleAsync(
        RecordWeightRequest request,
        [FromServices] RecordWeightCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var weight = await handler.HandleAsync(
            new RecordWeightCommand(currentUser.Id, request.MeasuredAt, request.WeightKg, request.Note),
            cancellationToken);

        return Results.CreatedAtRoute("GetHealthSummary", routeValues: null, new { data = weight });
    }
}
