using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopicStatus;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed record UpdateTechTopicStatusRequest(Guid TopicId, TechTopicStatus Status);

internal sealed class UpdateTechTopicStatusEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapPut("/topics/status", HandleAsync);

    private static async Task<IResult> HandleAsync(
        UpdateTechTopicStatusRequest request,
        ICommandHandler<UpdateTechTopicStatusCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new UpdateTechTopicStatusCommand(currentUser.Id, new TechTopicId(request.TopicId), request.Status),
            cancellationToken);

        return Results.Ok(new { message = "Topic status updated successfully" });
    }
}
