using PersonalHub.Modules.Users.Api.Contracts;
using PersonalHub.Modules.Users.Application.Commands.UpdateTimeZone;

namespace PersonalHub.Modules.Users.Api.Endpoints;

internal sealed class UpdateUserTimeZoneEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/api/v1/user-preferences/time-zone", HandleAsync)
            .WithTags("User Preferences");
    }

    private static async Task<IResult> HandleAsync(
        UpdateUserTimeZoneRequest request,
        ICommandHandler<UpdateUserTimeZoneCommand, UserPreferencesResponse?> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out _))
        {
            return TypedResults.Unauthorized();
        }

        var result = await handler.HandleAsync(
            new UpdateUserTimeZoneCommand(currentUser.Id, request.TimeZoneId),
            cancellationToken);

        return result is null
            ? TypedResults.Unauthorized()
            : TypedResults.Ok(new { data = result });
    }
}
