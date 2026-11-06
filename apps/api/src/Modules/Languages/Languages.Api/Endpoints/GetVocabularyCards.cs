using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Languages.Application.Queries.GetCards;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed class GetVocabularyCardsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/{code}/cards", HandleAsync)
            .WithName("GetVocabularyCards");
    }

    private static async Task<IResult> HandleAsync(
        string code,
        [FromServices] GetVocabularyCardsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] bool dueOnly = false,
        CancellationToken cancellationToken = default)
    {
        var cards = await handler.HandleAsync(
            new GetVocabularyCardsQuery(currentUser.Id, code, dueOnly),
            cancellationToken);

        return Results.Ok(new { data = cards });
    }
}
