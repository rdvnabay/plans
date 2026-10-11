using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/languages")]
public class LanguagesController : ControllerBase
{
    private readonly ILanguageService _languageService;

    public LanguagesController(ILanguageService languageService)
    {
        _languageService = languageService;
    }

    [HttpGet("profiles")]
    public async Task<IActionResult> GetProfiles([FromServices] ICurrentUser currentUser)
    {
        var profiles = await _languageService.GetProfilesAsync(currentUser.Id);
        return Ok(new { data = profiles });
    }

    [HttpGet("{code}/cards")]
    public async Task<IActionResult> GetCards(string code, [FromServices] ICurrentUser currentUser, [FromQuery] bool dueOnly = false)
    {
        var cards = dueOnly
            ? await _languageService.GetDueCardsAsync(currentUser.Id, code)
            : await _languageService.GetCardsAsync(currentUser.Id, code);

        return Ok(new { data = cards });
    }

    [HttpPost("cards")]
    public async Task<IActionResult> CreateCard([FromBody] CreateVocabularyCardRequest request, [FromServices] ICurrentUser currentUser)
    {
        var created = await _languageService.CreateCardAsync(currentUser.Id, request);
        return CreatedAtAction(nameof(GetCards), new { code = request.LanguageCode }, new { data = created });
    }

    [HttpPut("cards/{id:guid}")]
    public async Task<IActionResult> UpdateCard(
        Guid id,
        [FromBody] UpdateVocabularyCardRequest request,
        [FromServices] ICurrentUser currentUser)
    {
        var updated = await _languageService.UpdateCardAsync(currentUser.Id, id, request);
        return Ok(new { data = updated });
    }

    [HttpDelete("cards/{id:guid}")]
    public async Task<IActionResult> DeleteCard(Guid id, [FromServices] ICurrentUser currentUser)
    {
        await _languageService.DeleteCardAsync(currentUser.Id, id);
        return Ok(new { message = "Card deleted successfully" });
    }

    [HttpPost("cards/{id:guid}/review")]
    public async Task<IActionResult> ReviewCard(
        Guid id,
        [FromBody] ReviewCardRequest request,
        [FromServices] ICurrentUser currentUser)
    {
        var updated = await _languageService.ReviewCardAsync(currentUser.Id, id, request);
        return Ok(new { data = updated });
    }

    [HttpPost("{code}/sessions")]
    public async Task<IActionResult> RecordSession(string code, [FromBody] RecordLanguageSessionRequest request, [FromServices] ICurrentUser currentUser)
    {
        await _languageService.RecordSessionAsync(currentUser.Id, code, request);
        return Ok(new { message = "Session recorded successfully" });
    }
}
