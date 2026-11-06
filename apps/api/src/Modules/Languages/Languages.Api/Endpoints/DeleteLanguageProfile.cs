using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Languages.Application.Commands.DeleteProfile;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed class DeleteLanguageProfileEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/profiles/{code}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        string code,
        [FromServices] DeleteLanguageProfileCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteLanguageProfileCommand(currentUser.Id, code),
            cancellationToken);

        return Results.NoContent();
    }
}
