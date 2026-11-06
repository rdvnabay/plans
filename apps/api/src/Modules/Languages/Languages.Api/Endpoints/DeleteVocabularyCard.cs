using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Languages.Application.Commands.DeleteCard;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed class DeleteVocabularyCardEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/cards/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        [FromServices] DeleteVocabularyCardCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteVocabularyCardCommand(currentUser.Id, id),
            cancellationToken);

        return Results.NoContent();
    }
}
