using Microsoft.AspNetCore.Authorization;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed record UpdateTechTopicRequest(string Title, string? Tag = "dev", int Order = 1);

internal sealed class UpdateTechTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapPut("/phases/{phaseId:guid}/topics/{topicId:guid}", HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = AuthorizationRoles.Administrator });

    private static async Task<IResult> HandleAsync(
        Guid phaseId,
        Guid topicId,
        UpdateTechTopicRequest request,
        ICommandHandler<UpdateTechTopicCommand, TechTopicDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new UpdateTechTopicCommand(currentUser.Id, new TechPhaseId(phaseId), new TechTopicId(topicId), request.Title, request.Tag ?? "dev", request.Order),
            cancellationToken);

        return Results.Ok(new { data = updated });
    }
}
