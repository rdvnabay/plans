using Microsoft.AspNetCore.Authorization;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed record UpdateTechTopicRequest(string Title, string? Tag = "dev", int Order = 1);

internal sealed class UpdateTechTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapPut("/phases/{phaseId}/topics/{topicId}", HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = AuthorizationRoles.Administrator });

    private static async Task<IResult> HandleAsync(
        string phaseId,
        string topicId,
        UpdateTechTopicRequest request,
        ICommandHandler<UpdateTechTopicCommand, TechTopic> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new UpdateTechTopicCommand(currentUser.Id, phaseId, topicId, request.Title, request.Tag ?? "dev", request.Order),
            cancellationToken);

        return Results.Ok(new { data = updated });
    }
}
