using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Users.Api.Contracts;
using PersonalHub.Modules.Users.Application.Commands.UpdateTimeZone;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Api.Endpoints.UpdateUserTimeZone;

internal static class UpdateUserTimeZoneEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] UpdateUserTimeZoneRequest request,
        [FromServices] ICommandHandler<UpdateUserTimeZoneCommand, UserPreferencesResponse?> handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out _))
        {
            return Results.Unauthorized();
        }

        var result = await handler.HandleAsync(
            new UpdateUserTimeZoneCommand(currentUser.Id, request.TimeZoneId),
            cancellationToken);

        return result is null
            ? Results.Unauthorized()
            : Results.Ok(new { data = result });
    }
}
