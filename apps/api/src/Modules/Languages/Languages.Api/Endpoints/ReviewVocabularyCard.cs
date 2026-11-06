using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Languages.Application.Commands.ReviewCard;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed class ReviewVocabularyCardEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/cards/{id:guid}/review", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] ReviewCardRequest request,
        [FromServices] ReviewVocabularyCardCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new ReviewVocabularyCardCommand(currentUser.Id, id, request.Result),
            cancellationToken);

        return Results.Ok(new { data = updated });
    }
}
