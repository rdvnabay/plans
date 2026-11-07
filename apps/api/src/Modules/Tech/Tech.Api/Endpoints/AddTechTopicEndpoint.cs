using Microsoft.AspNetCore.Authorization;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed record AddTechTopicRequest(string Title, string? Tag = "dev", int Order = 1);

internal sealed class AddTechTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapPost("/phases/{phaseId:guid}/topics", HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = AuthorizationRoles.Administrator });

    private static async Task<IResult> HandleAsync(
        Guid phaseId,
        AddTechTopicRequest request,
        ICommandHandler<AddTechTopicCommand, TechTopicDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(
            new AddTechTopicCommand(currentUser.Id, new TechPhaseId(phaseId), request.Title, request.Tag ?? "dev", request.Order),
            cancellationToken);

        return Results.Created("/api/v1/tech/roadmap", new { data = created });
    }
}
