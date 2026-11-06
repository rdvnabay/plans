using PersonalHub.Modules.Users.Application.Queries.GetModulePreferences;

namespace PersonalHub.Modules.Users.Api.Endpoints;

internal sealed class GetModulePreferencesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/v1/user-modules", HandleAsync)
            .WithTags("User Modules");
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetModulePreferencesQuery, ModulePreferencesResponse> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetModulePreferencesQuery(currentUser.Id),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}
