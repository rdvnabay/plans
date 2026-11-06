using Microsoft.AspNetCore.Authorization;
using PersonalHub.Modules.Islam.Application.Commands.DeleteIslamTopic;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed class DeleteIslamTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/categories/{categoryId}/topics/{topicId}", HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = "Administrator" });
    }

    private static async Task<IResult> HandleAsync(
        string categoryId,
        string topicId,
        ICommandHandler<DeleteIslamTopicCommand> handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteIslamTopicCommand(categoryId, topicId), cancellationToken);
        return TypedResults.NoContent();
    }
}
