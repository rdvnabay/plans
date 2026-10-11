using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using PersonalHub.Api.Identity;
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
    public async Task<IActionResult> GetSummary([FromServices] ICurrentUser currentUser)
    {
        var summary = await _islamService.GetSummaryAsync(currentUser.Id);
        return Ok(new { data = summary });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession([FromBody] CreateIslamSessionRequest request, [FromServices] ICurrentUser currentUser)
    {
        await _islamService.RecordSessionAsync(currentUser.Id, request);
        return Ok(new { message = "Islam study session recorded successfully" });
    }

    [HttpPost("notes")]
    public async Task<IActionResult> AddNote([FromBody] CreateIslamNoteRequest request, [FromServices] ICurrentUser currentUser)
    {
        var created = await _islamService.AddNoteAsync(currentUser.Id, request);
        return Ok(new { data = created });
    }

    [HttpDelete("notes/{noteId:guid}")]
    public async Task<IActionResult> DeleteNote(Guid noteId, [FromServices] ICurrentUser currentUser)
    {
        await _islamService.DeleteNoteAsync(currentUser.Id, noteId);
        return Ok(new { message = "Note deleted successfully" });
    }

    [HttpGet("topics/{topicId}/notes")]
    public async Task<IActionResult> GetTopicNotes(string topicId, [FromServices] ICurrentUser currentUser)
    {
        var notes = await _islamService.GetNotesByTopicAsync(currentUser.Id, topicId);
        return Ok(new { data = notes });
    }

    [HttpPost("categories/{categoryId}/topics")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> AddTopic(string categoryId, [FromBody] CreateIslamTopicRequest request)
    {
        var created = await _islamService.AddTopicAsync(categoryId, request.Title, request.Description ?? "", request.Order);
        return Ok(new { data = created });
    }

    [HttpPut("categories/{categoryId}/topics/{topicId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> UpdateTopic(string categoryId, string topicId, [FromBody] CreateIslamTopicRequest request)
    {
        var updated = await _islamService.UpdateTopicAsync(categoryId, topicId, request.Title, request.Description ?? "", request.Order);
        return Ok(new { data = updated });
    }

    [HttpDelete("categories/{categoryId}/topics/{topicId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> DeleteTopic(string categoryId, string topicId)
    {
        await _islamService.DeleteTopicAsync(categoryId, topicId);
        return Ok(new { message = "Topic deleted successfully" });
    }
}
