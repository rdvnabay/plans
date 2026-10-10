using Microsoft.AspNetCore.Mvc;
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
    public async Task<IActionResult> GetProfiles([FromQuery] string userId = "demo_user")
    {
        var profiles = await _languageService.GetProfilesAsync(userId);
        return Ok(new { data = profiles });
    }

    [HttpGet("{code}/cards")]
    public async Task<IActionResult> GetCards(string code, [FromQuery] string userId = "demo_user", [FromQuery] bool dueOnly = false)
    {
        var cards = dueOnly
            ? await _languageService.GetDueCardsAsync(userId, code)
            : await _languageService.GetCardsAsync(userId, code);

        return Ok(new { data = cards });
    }

    [HttpPost("cards")]
    public async Task<IActionResult> CreateCard([FromBody] CreateVocabularyCardRequest request, [FromQuery] string userId = "demo_user")
    {
        if (string.IsNullOrWhiteSpace(request.Word) || string.IsNullOrWhiteSpace(request.Meaning))
            return BadRequest(new { error = "Word and meaning are required." });

        var created = await _languageService.CreateCardAsync(userId, request);
        return CreatedAtAction(nameof(GetCards), new { code = request.LanguageCode }, new { data = created });
    }

    [HttpPut("cards/{id:guid}")]
    public async Task<IActionResult> UpdateCard(Guid id, [FromBody] UpdateVocabularyCardRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Word) || string.IsNullOrWhiteSpace(request.Meaning))
            return BadRequest(new { error = "Word and meaning are required." });

        try
        {
            var updated = await _languageService.UpdateCardAsync(id, request);
            return Ok(new { data = updated });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Card not found: {id}" });
        }
    }

    [HttpDelete("cards/{id:guid}")]
    public async Task<IActionResult> DeleteCard(Guid id)
    {
        await _languageService.DeleteCardAsync(id);
        return Ok(new { message = "Card deleted successfully" });
    }

    [HttpPost("cards/{id:guid}/review")]
    public async Task<IActionResult> ReviewCard(Guid id, [FromBody] ReviewCardRequest request)
    {
        try
        {
            var updated = await _languageService.ReviewCardAsync(id, request);
            return Ok(new { data = updated });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Card not found: {id}" });
        }
    }

    [HttpPost("{code}/sessions")]
    public async Task<IActionResult> RecordSession(string code, [FromBody] RecordLanguageSessionRequest request, [FromQuery] string userId = "demo_user")
    {
        if (request.DurationMinutes <= 0)
            return BadRequest(new { error = "Duration must be greater than zero." });

        await _languageService.RecordSessionAsync(userId, code, request);
        return Ok(new { message = "Session recorded successfully" });
    }
}
