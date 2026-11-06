using Microsoft.AspNetCore.Authorization;
using PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed class DeleteTechTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapDelete("/phases/{phaseId}/topics/{topicId}", HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = AuthorizationRoles.Administrator });

    private static async Task<IResult> HandleAsync(
        string phaseId,
        string topicId,
        ICommandHandler<DeleteTechTopicCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteTechTopicCommand(currentUser.Id, phaseId, topicId),
            cancellationToken);

        return Results.NoContent();
    }
}
