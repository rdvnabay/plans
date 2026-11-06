using PersonalHub.Modules.Languages.Application.Contracts;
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
        IQueryHandler<GetVocabularyCardsQuery, IReadOnlyList<VocabularyCardDto>> handler,
        ICurrentUser currentUser,
        bool dueOnly = false,
        CancellationToken cancellationToken = default)
    {
        var cards = await handler.HandleAsync(
            new GetVocabularyCardsQuery(currentUser.Id, code, dueOnly),
            cancellationToken);

        return Results.Ok(new { data = cards });
    }
}
