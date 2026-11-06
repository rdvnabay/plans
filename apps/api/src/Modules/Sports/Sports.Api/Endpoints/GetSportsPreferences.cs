using PersonalHub.Modules.Sports.Application.Queries.GetSportsPreferences;

namespace PersonalHub.Modules.Sports.Api.Endpoints;

internal sealed class GetSportsPreferencesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/preferences", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetSportsPreferencesQuery, SportsPreferencesResponse?> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var preferences = await handler.HandleAsync(
            new GetSportsPreferencesQuery(currentUser.Id),
            cancellationToken);

        return preferences is null
            ? Results.Unauthorized()
            : Results.Ok(new { data = preferences });
    }
}
