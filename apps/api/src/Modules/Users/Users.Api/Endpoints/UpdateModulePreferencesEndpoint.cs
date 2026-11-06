using PersonalHub.Modules.Users.Api.Contracts;
using PersonalHub.Modules.Users.Application.Commands.UpdateModulePreferences;

namespace PersonalHub.Modules.Users.Api.Endpoints;

internal sealed class UpdateModulePreferencesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/api/v1/user-modules", HandleAsync)
            .WithTags("User Modules");
    }

    private static async Task<IResult> HandleAsync(
        UpdateModulePreferencesRequest request,
        ICommandHandler<UpdateModulePreferencesCommand, IReadOnlyList<ModulePreference>?> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new UpdateModulePreferencesCommand(currentUser.Id, request.EnabledModuleKeys),
            cancellationToken);

        return result is null
            ? TypedResults.Unauthorized()
            : TypedResults.Ok(new { data = result });
    }
}
