using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Languages.Application.Commands.UpdateCard;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed class UpdateVocabularyCardEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/cards/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] UpdateVocabularyCardRequest request,
        [FromServices] UpdateVocabularyCardCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new UpdateVocabularyCardCommand(
                currentUser.Id,
                id,
                request.Word,
                request.Meaning,
                request.ExampleSentence,
                request.Phonetic),
            cancellationToken);

        return Results.Ok(new { data = updated });
    }
}
