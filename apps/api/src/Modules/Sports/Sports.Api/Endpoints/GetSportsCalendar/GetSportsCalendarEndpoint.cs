using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsCalendar;

namespace PersonalHub.Modules.Sports.Api.Endpoints.GetSportsCalendar;

internal static class GetSportsCalendarEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetSportsCalendarQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] int? year,
        [FromQuery] int? month,
        CancellationToken cancellationToken = default)
    {
        var calendar = await handler.HandleAsync(
            new GetSportsCalendarQuery(currentUser.Id, year, month),
            cancellationToken);

        return Results.Ok(new { data = calendar });
    }
}