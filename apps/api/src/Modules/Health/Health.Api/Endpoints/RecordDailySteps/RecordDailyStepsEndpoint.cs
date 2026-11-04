using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Health.Application.Commands.RecordDailySteps;

namespace PersonalHub.Modules.Health.Api.Endpoints.RecordDailySteps;

internal static class RecordDailyStepsEndpoint
{
    internal static async Task<IResult> HandleAsync(
        RecordDailyStepsRequest request,
        [FromServices] RecordDailyStepsCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new RecordDailyStepsCommand(currentUser.Id, request.Date, request.Steps),
            cancellationToken);

        return Results.Ok(new { data = new { request.Date, request.Steps } });
    }
}
