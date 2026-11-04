using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints.UpdateIslamTopic;

internal static class UpdateIslamTopicEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string categoryId,
        string topicId,
        [FromBody] CreateIslamTopicRequest request,
        [FromServices] UpdateIslamTopicCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new UpdateIslamTopicCommand(categoryId, topicId, request),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}
