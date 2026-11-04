using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Islam.Application.Commands.DeleteIslamTopic;

namespace PersonalHub.Modules.Islam.Api.Endpoints.DeleteIslamTopic;

internal static class DeleteIslamTopicEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string categoryId,
        string topicId,
        [FromServices] DeleteIslamTopicCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteIslamTopicCommand(categoryId, topicId),
            cancellationToken);

        return Results.NoContent();
    }
}
