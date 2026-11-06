using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsCalendar;

namespace PersonalHub.Modules.Sports.Api.Endpoints;

internal sealed class GetSportsCalendarEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/calendar", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetSportsCalendarQuery, SportsCalendarResponse> handler,
        ICurrentUser currentUser,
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
