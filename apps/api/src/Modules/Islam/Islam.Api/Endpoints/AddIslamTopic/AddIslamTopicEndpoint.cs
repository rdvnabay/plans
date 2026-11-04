using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints.AddIslamTopic;

internal static class AddIslamTopicEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string categoryId,
        [FromBody] CreateIslamTopicRequest request,
        [FromServices] AddIslamTopicCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new AddIslamTopicCommand(categoryId, request),
            cancellationToken);

        return Results.CreatedAtRoute(
            IslamEndpoints.GetSummaryRouteName,
            value: new { data = result });
    }
}
