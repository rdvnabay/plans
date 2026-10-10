using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/islam")]
public class IslamController : ControllerBase
{
    private readonly IIslamService _islamService;

    public IslamController(IIslamService islamService)
    {
        _islamService = islamService;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary([FromQuery] string userId = "demo_user")
    {
        var summary = await _islamService.GetSummaryAsync(userId);
        return Ok(new { data = summary });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession([FromBody] CreateIslamSessionRequest request, [FromQuery] string userId = "demo_user")
    {
        if (request.DurationMinutes <= 0)
            return BadRequest(new { error = "Duration must be greater than zero." });

        if (string.IsNullOrWhiteSpace(request.TopicId))
            return BadRequest(new { error = "TopicId is required." });

        await _islamService.RecordSessionAsync(userId, request);
        return Ok(new { message = "Islam study session recorded successfully" });
    }

    [HttpPost("notes")]
    public async Task<IActionResult> AddNote([FromBody] CreateIslamNoteRequest request, [FromQuery] string userId = "demo_user")
    {
        if (string.IsNullOrWhiteSpace(request.Title) || string.IsNullOrWhiteSpace(request.Content))
            return BadRequest(new { error = "Title and Content are required." });

        var created = await _islamService.AddNoteAsync(userId, request);
        return Ok(new { data = created });
    }

    [HttpDelete("notes/{noteId:guid}")]
    public async Task<IActionResult> DeleteNote(Guid noteId)
    {
        await _islamService.DeleteNoteAsync(noteId);
        return Ok(new { message = "Note deleted successfully" });
    }

    [HttpGet("topics/{topicId}/notes")]
    public async Task<IActionResult> GetTopicNotes(string topicId, [FromQuery] string userId = "demo_user")
    {
        var notes = await _islamService.GetNotesByTopicAsync(userId, topicId);
        return Ok(new { data = notes });
    }

    [HttpPost("categories/{categoryId}/topics")]
    public async Task<IActionResult> AddTopic(string categoryId, [FromBody] CreateIslamTopicRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            return BadRequest(new { error = "Konu başlığı zorunludur." });

        var created = await _islamService.AddTopicAsync(categoryId, request.Title, request.Description ?? "", request.Order);
        return Ok(new { data = created });
    }

    [HttpPut("categories/{categoryId}/topics/{topicId}")]
    public async Task<IActionResult> UpdateTopic(string categoryId, string topicId, [FromBody] CreateIslamTopicRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            return BadRequest(new { error = "Konu başlığı zorunludur." });

        var updated = await _islamService.UpdateTopicAsync(categoryId, topicId, request.Title, request.Description ?? "", request.Order);
        return Ok(new { data = updated });
    }

    [HttpDelete("categories/{categoryId}/topics/{topicId}")]
    public async Task<IActionResult> DeleteTopic(string categoryId, string topicId)
    {
        await _islamService.DeleteTopicAsync(categoryId, topicId);
        return Ok(new { message = "Topic deleted successfully" });
    }
}

public record CreateIslamTopicRequest(string Title, string? Description, int Order = 1);
