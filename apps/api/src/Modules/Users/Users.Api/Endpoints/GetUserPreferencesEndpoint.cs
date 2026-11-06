using PersonalHub.Modules.Users.Application.Queries.GetTimeZone;

namespace PersonalHub.Modules.Users.Api.Endpoints;

internal sealed class GetUserPreferencesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/v1/user-preferences", HandleAsync)
            .WithTags("User Preferences");
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetUserTimeZoneQuery, UserPreferencesResponse> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetUserTimeZoneQuery(currentUser.Id),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}
