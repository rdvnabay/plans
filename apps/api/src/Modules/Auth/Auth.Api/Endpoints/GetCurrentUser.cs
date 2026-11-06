using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Contracts;
using PersonalHub.Modules.Auth.Application.Queries.GetCurrentUser;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed class GetCurrentUserEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/me", HandleAsync)
            .WithName("Auth_Me");
    }

    private static async Task<IResult> HandleAsync(
        ICurrentUser currentUser,
        IQueryHandler<GetCurrentUserQuery, CurrentUserDto?> handler,
        CancellationToken cancellationToken)
    {
        var user = await handler.HandleAsync(
            new GetCurrentUserQuery(currentUser.RequireUserId()),
            cancellationToken);

        return user is null
            ? TypedResults.Unauthorized()
            : TypedResults.Ok(new { data = CurrentUserResponse.From(user) });
    }
}
