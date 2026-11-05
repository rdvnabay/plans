using Microsoft.AspNetCore.Authorization;
using PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed record AddIslamTopicRequest(string Title, string? Description, int Order = 1);

internal sealed class AddIslamTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/categories/{categoryId}/topics", HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = "Administrator" });
    }

    private static async Task<IResult> HandleAsync(
        string categoryId,
        AddIslamTopicRequest request,
        AddIslamTopicCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new AddIslamTopicCommand(categoryId, new CreateIslamTopicRequest(request.Title, request.Description, request.Order)),
            cancellationToken);

        return TypedResults.CreatedAtRoute(new { data = result }, IslamEndpoints.GetSummaryRouteName);
    }
}
