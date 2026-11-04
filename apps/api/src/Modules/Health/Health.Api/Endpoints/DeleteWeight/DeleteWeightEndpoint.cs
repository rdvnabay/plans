using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Health.Application.Commands.DeleteWeight;

namespace PersonalHub.Modules.Health.Api.Endpoints.DeleteWeight;

internal static class DeleteWeightEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [Microsoft.AspNetCore.Mvc.FromServices] DeleteWeightCommandHandler handler,
        [Microsoft.AspNetCore.Mvc.FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteWeightCommand(currentUser.Id, id), cancellationToken);
        return Results.NoContent();
    }
}
