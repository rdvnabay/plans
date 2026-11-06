using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Users.Api.Contracts;
using PersonalHub.Modules.Users.Application.Commands.UpdateModulePreferences;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Api.Endpoints.UpdateModulePreferences;

internal static class UpdateModulePreferencesEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] UpdateModulePreferencesRequest request,
        [FromServices] ICommandHandler<UpdateModulePreferencesCommand, IReadOnlyList<ModulePreference>?> handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new UpdateModulePreferencesCommand(currentUser.Id, request.EnabledModuleKeys),
            cancellationToken);

        return result is null
            ? Results.Unauthorized()
            : Results.Ok(new { data = result });
    }
}
