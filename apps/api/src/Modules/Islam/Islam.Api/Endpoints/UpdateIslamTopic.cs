using Microsoft.AspNetCore.Authorization;
using PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed record UpdateIslamTopicRequest(string Title, string? Description, int Order = 1);

internal sealed class UpdateIslamTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/categories/{categoryId}/topics/{topicId}", HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = "Administrator" });
    }

    private static async Task<IResult> HandleAsync(
        string categoryId,
        string topicId,
        UpdateIslamTopicRequest request,
        UpdateIslamTopicCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new UpdateIslamTopicCommand(categoryId, topicId, new CreateIslamTopicRequest(request.Title, request.Description, request.Order)),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}
