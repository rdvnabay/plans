using Microsoft.AspNetCore.Authorization;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Commands.AddTechResource;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed record AddTechResourceRequest(
    Guid TopicId,
    string Title,
    string Url,
    ResourceType Type);

internal sealed class AddTechResourceEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapPost("/resources", HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = AuthorizationRoles.Administrator });

    private static async Task<IResult> HandleAsync(
        AddTechResourceRequest request,
        ICommandHandler<AddTechResourceCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new AddTechResourceCommand(currentUser.Id, new TechTopicId(request.TopicId), request.Title, request.Url, request.Type),
            cancellationToken);

        return Results.Created("/api/v1/tech/roadmap", new { data = new { message = "Resource added successfully" } });
    }
}
