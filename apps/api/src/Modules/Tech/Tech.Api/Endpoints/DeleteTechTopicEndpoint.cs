using Microsoft.AspNetCore.Authorization;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed class DeleteTechTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapDelete("/phases/{phaseId:guid}/topics/{topicId:guid}", HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = AuthorizationRoles.Administrator });

    private static async Task<IResult> HandleAsync(
        Guid phaseId,
        Guid topicId,
        ICommandHandler<DeleteTechTopicCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteTechTopicCommand(currentUser.Id, new TechPhaseId(phaseId), new TechTopicId(topicId)),
            cancellationToken);

        return Results.NoContent();
    }
}
