using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Languages.Application.Commands.CreateCard;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed class CreateVocabularyCardEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/cards", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        [FromBody] CreateVocabularyCardRequest request,
        [FromServices] CreateVocabularyCardCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(
            new CreateVocabularyCardCommand(
                currentUser.Id,
                request.LanguageCode,
                request.Word,
                request.Meaning,
                request.ExampleSentence,
                request.Phonetic),
            cancellationToken);

        return Results.CreatedAtRoute(
            "GetVocabularyCards",
            new { code = request.LanguageCode },
            new { data = created });
    }
}
