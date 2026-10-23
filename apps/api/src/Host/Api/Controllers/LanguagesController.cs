using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.Language.Commands.CreateCard;
using PersonalHub.Application.Modules.Language.Commands.CreateProfile;
using PersonalHub.Application.Modules.Language.Commands.DeleteCard;
using PersonalHub.Application.Modules.Language.Commands.DeleteProfile;
using PersonalHub.Application.Modules.Language.Commands.RecordSession;
using PersonalHub.Application.Modules.Language.Commands.ReviewCard;
using PersonalHub.Application.Modules.Language.Commands.UpdateCard;
using PersonalHub.Application.Modules.Language.Commands.UpdateProfile;
using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Application.Modules.Language.Queries.GetCards;
using PersonalHub.Application.Modules.Language.Queries.GetProfiles;
namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/languages")]
public class LanguagesController : ControllerBase
{
    [HttpPost("profiles")]
    public async Task<IActionResult> CreateProfile(
        [FromBody] CreateLanguageProfileRequest request,
        [FromServices] CreateLanguageProfileCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var profile = await handler.HandleAsync(
            new CreateLanguageProfileCommand(currentUser.Id, request), cancellationToken);
        return CreatedAtAction(nameof(GetProfiles), value: new { data = profile });
    }

    [HttpGet("profiles")]
    public async Task<IActionResult> GetProfiles(
        [FromServices] GetLanguageProfilesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var profiles = await handler.HandleAsync(new GetLanguageProfilesQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = profiles });
    }

    [HttpPut("profiles/{code}")]
    public async Task<IActionResult> UpdateProfile(
        string code,
        [FromBody] UpdateLanguageProfileRequest request,
        [FromServices] UpdateLanguageProfileCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(new UpdateLanguageProfileCommand(currentUser.Id, code, request), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpDelete("profiles/{code}")]
    public async Task<IActionResult> DeleteProfile(
        string code,
        [FromServices] DeleteLanguageProfileCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteLanguageProfileCommand(currentUser.Id, code), cancellationToken);
        return NoContent();
    }

    [HttpGet("{code}/cards")]
    public async Task<IActionResult> GetCards(
        string code,
        [FromServices] GetVocabularyCardsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] bool dueOnly = false,
        CancellationToken cancellationToken = default)
    {
        var cards = await handler.HandleAsync(
            new GetVocabularyCardsQuery(currentUser.Id, code, dueOnly), cancellationToken);
        return Ok(new { data = cards });
    }

    [HttpPost("cards")]
    public async Task<IActionResult> CreateCard(
        [FromBody] CreateVocabularyCardRequest request,
        [FromServices] CreateVocabularyCardCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(new CreateVocabularyCardCommand(currentUser.Id, request), cancellationToken);
        return CreatedAtAction(nameof(GetCards), new { code = request.LanguageCode }, new { data = created });
    }

    [HttpPut("cards/{id:guid}")]
    public async Task<IActionResult> UpdateCard(
        Guid id,
        [FromBody] UpdateVocabularyCardRequest request,
        [FromServices] UpdateVocabularyCardCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new UpdateVocabularyCardCommand(currentUser.Id, id, request), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpDelete("cards/{id:guid}")]
    public async Task<IActionResult> DeleteCard(
        Guid id,
        [FromServices] DeleteVocabularyCardCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteVocabularyCardCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }

    [HttpPost("cards/{id:guid}/review")]
    public async Task<IActionResult> ReviewCard(
        Guid id,
        [FromBody] ReviewCardRequest request,
        [FromServices] ReviewVocabularyCardCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new ReviewVocabularyCardCommand(currentUser.Id, id, request.Result), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpPost("{code}/sessions")]
    public async Task<IActionResult> RecordSession(
        string code,
        [FromBody] RecordLanguageSessionRequest request,
        [FromServices] RecordLanguageSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var id = await handler.HandleAsync(new RecordLanguageSessionCommand(currentUser.Id, code, request), cancellationToken);
        return Created($"/api/v1/sessions/{id}", new { message = "Session recorded successfully", data = new { id } });
    }
}
