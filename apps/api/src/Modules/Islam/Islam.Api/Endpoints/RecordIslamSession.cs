using PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed record RecordIslamSessionRequest(string TopicId, string TopicTitle, int DurationMinutes, string? Notes, string? ReferenceSource);

internal sealed class RecordIslamSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/sessions", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        RecordIslamSessionRequest request,
        RecordIslamSessionCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var sessionId = await handler.HandleAsync(
            new RecordIslamSessionCommand(currentUser.Id, new CreateIslamSessionRequest(request.TopicId, request.TopicTitle, request.DurationMinutes, request.Notes, request.ReferenceSource)),
            cancellationToken);

        return TypedResults.Created($"/api/v1/sessions/{sessionId}", new
        {
            data = new { id = sessionId },
            message = "Islam study session recorded successfully"
        });
    }
}
