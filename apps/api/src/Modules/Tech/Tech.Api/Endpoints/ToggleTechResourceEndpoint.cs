using PersonalHub.Modules.Tech.Application.Commands.ToggleTechResource;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed class ToggleTechResourceEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapPatch("/resources/{resourceId:guid}/toggle", HandleAsync);

    private static async Task<IResult> HandleAsync(
        Guid resourceId,
        ICommandHandler<ToggleTechResourceCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new ToggleTechResourceCommand(currentUser.Id, resourceId),
            cancellationToken);

        return Results.Ok(new { message = "Resource toggled successfully" });
    }
}
