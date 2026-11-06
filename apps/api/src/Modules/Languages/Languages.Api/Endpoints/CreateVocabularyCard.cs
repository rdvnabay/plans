using PersonalHub.Modules.Languages.Application.Commands.CreateCard;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed record CreateVocabularyCardRequest(
    string LanguageCode,
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic);

internal sealed class CreateVocabularyCardEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/cards", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        CreateVocabularyCardRequest request,
        ICommandHandler<CreateVocabularyCardCommand, VocabularyCardDto> handler,
        ICurrentUser currentUser,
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
