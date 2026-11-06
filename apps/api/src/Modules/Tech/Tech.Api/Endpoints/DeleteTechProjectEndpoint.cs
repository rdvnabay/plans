using PersonalHub.Modules.Tech.Application.Commands.DeleteTechProject;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed class DeleteTechProjectEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapDelete("/projects/{projectId:guid}", HandleAsync);

    private static async Task<IResult> HandleAsync(
        Guid projectId,
        ICommandHandler<DeleteTechProjectCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteTechProjectCommand(currentUser.Id, projectId),
            cancellationToken);

        return Results.NoContent();
    }
}
