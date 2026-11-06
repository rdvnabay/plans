using PersonalHub.Modules.Languages.Application.Commands.CreateProfile;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed record CreateLanguageProfileRequest(
    string LanguageCode,
    string LanguageName,
    string CurrentLevel,
    string? Flag);

internal sealed class CreateLanguageProfileEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/profiles", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        CreateLanguageProfileRequest request,
        ICommandHandler<CreateLanguageProfileCommand, LanguageProfileDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var profile = await handler.HandleAsync(
            new CreateLanguageProfileCommand(
                currentUser.Id,
                request.LanguageCode,
                request.LanguageName,
                request.CurrentLevel,
                request.Flag),
            cancellationToken);

        return Results.CreatedAtRoute(
            "GetLanguageProfiles",
            routeValues: null,
            new { data = profile });
    }
}
