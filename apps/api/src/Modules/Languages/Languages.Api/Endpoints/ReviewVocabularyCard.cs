using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Commands.ReviewCard;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed record ReviewCardRequest(ReviewResult Result);

internal sealed class ReviewVocabularyCardEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/cards/{id:guid}/review", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        ReviewCardRequest request,
        ICommandHandler<ReviewVocabularyCardCommand, VocabularyCardDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new ReviewVocabularyCardCommand(currentUser.Id, id, request.Result),
            cancellationToken);

        return Results.Ok(new { data = updated });
    }
}
