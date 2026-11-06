using PersonalHub.Modules.Tech.Application.Commands.AddTechProject;
using PersonalHub.Modules.Tech.Application.Contracts;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed record AddTechProjectRequest(
    string Title,
    string Description,
    string RepoUrl,
    string? LiveUrl,
    List<string> TechStack);

internal sealed class AddTechProjectEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapPost("/projects", HandleAsync);

    private static async Task<IResult> HandleAsync(
        AddTechProjectRequest request,
        ICommandHandler<AddTechProjectCommand, TechPortfolioProjectDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var project = await handler.HandleAsync(
            new AddTechProjectCommand(currentUser.Id, request.Title, request.Description, request.RepoUrl, request.LiveUrl, request.TechStack),
            cancellationToken);

        return Results.Created("/api/v1/tech/roadmap", new { data = project });
    }
}
