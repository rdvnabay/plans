using PersonalHub.Modules.Languages.Application.Commands.UpdateCard;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed record UpdateVocabularyCardRequest(
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic);

internal sealed class UpdateVocabularyCardEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/cards/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        UpdateVocabularyCardRequest request,
        ICommandHandler<UpdateVocabularyCardCommand, VocabularyCardDto> handler,
        ICurrentUser currentUser,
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
