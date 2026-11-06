using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Languages.Application.Commands.RecordSession;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed class RecordLanguageSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/{code}/sessions", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        string code,
        [FromBody] RecordLanguageSessionRequest request,
        [FromServices] RecordLanguageSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var id = await handler.HandleAsync(
            new RecordLanguageSessionCommand(
                currentUser.Id,
                code,
                request.DurationMinutes,
                request.ActivityType,
                request.Notes,
                request.SessionDate,
                request.PlanBlockId),
            cancellationToken);

        return Results.Created(
            $"/api/v1/sessions/{id}",
            new
            {
                message = "Session recorded successfully",
                data = new { id }
            });
    }
}
