using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.StudySessions.Application.Queries.GetStudySessions;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints.GetStudySessions;

internal static class GetStudySessionsEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromQuery] DateOnly? date,
        [FromServices] GetStudySessionsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var sessions = await handler.HandleAsync(
            new GetStudySessionsQuery(currentUser.Id, date),
            cancellationToken);

        return Results.Ok(new { data = sessions });
    }
}