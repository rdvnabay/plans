using PersonalHub.Modules.Languages.Application.Commands.UpdateProfile;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed record UpdateLanguageProfileRequest(string CurrentLevel);

internal sealed class UpdateLanguageProfileEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/profiles/{code}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        string code,
        UpdateLanguageProfileRequest request,
        ICommandHandler<UpdateLanguageProfileCommand, UpdatedLanguageProfileDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new UpdateLanguageProfileCommand(currentUser.Id, code, request.CurrentLevel),
            cancellationToken);

        return Results.Ok(new { data = updated });
    }
}
