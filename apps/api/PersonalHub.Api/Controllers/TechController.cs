using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/tech")]
public class TechController : ControllerBase
{
    private readonly ITechService _techService;

    public TechController(ITechService techService)
    {
        _techService = techService;
    }

    [HttpGet("roadmap")]
    public async Task<IActionResult> GetRoadmap([FromQuery] string userId = "demo_user")
    {
        var summary = await _techService.GetSummaryAsync(userId);
        return Ok(new { data = summary });
    }

    [HttpPut("topics/status")]
    public async Task<IActionResult> UpdateTopicStatus([FromBody] UpdateTopicStatusRequest request, [FromQuery] string userId = "demo_user")
    {
        await _techService.UpdateTopicStatusAsync(userId, request);
        return Ok(new { message = "Topic status updated successfully" });
    }

    [HttpPost("resources")]
    public async Task<IActionResult> AddResource([FromBody] CreateTechResourceRequest request, [FromQuery] string userId = "demo_user")
    {
        await _techService.AddResourceAsync(userId, request);
        return Ok(new { message = "Resource added successfully" });
    }

    [HttpPatch("resources/{resourceId:guid}/toggle")]
    public async Task<IActionResult> ToggleResource(Guid resourceId, [FromQuery] string userId = "demo_user")
    {
        await _techService.ToggleResourceAsync(userId, resourceId);
        return Ok(new { message = "Resource toggled successfully" });
    }

    [HttpPost("projects")]
    public async Task<IActionResult> AddProject([FromBody] CreatePortfolioProjectRequest request, [FromQuery] string userId = "demo_user")
    {
        var project = await _techService.AddProjectAsync(userId, request);
        return Ok(new { data = project });
    }

    [HttpDelete("projects/{projectId:guid}")]
    public async Task<IActionResult> DeleteProject(Guid projectId, [FromQuery] string userId = "demo_user")
    {
        await _techService.DeleteProjectAsync(userId, projectId);
        return Ok(new { message = "Project deleted successfully" });
    }

    [HttpPost("phases/{phaseId}/topics")]
    public async Task<IActionResult> AddTopic(string phaseId, [FromBody] CreateTechTopicRequest request, [FromQuery] string userId = "demo_user")
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            return BadRequest(new { error = "Konu başlığı zorunludur." });

        var created = await _techService.AddTopicAsync(userId, phaseId, request.Title, request.Tag ?? "dev", request.Order);
        return Ok(new { data = created });
    }

    [HttpPut("phases/{phaseId}/topics/{topicId}")]
    public async Task<IActionResult> UpdateTopic(string phaseId, string topicId, [FromBody] CreateTechTopicRequest request, [FromQuery] string userId = "demo_user")
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            return BadRequest(new { error = "Konu başlığı zorunludur." });

        var updated = await _techService.UpdateTopicAsync(userId, phaseId, topicId, request.Title, request.Tag ?? "dev", request.Order);
        return Ok(new { data = updated });
    }

    [HttpDelete("phases/{phaseId}/topics/{topicId}")]
    public async Task<IActionResult> DeleteTopic(string phaseId, string topicId, [FromQuery] string userId = "demo_user")
    {
        await _techService.DeleteTopicAsync(userId, phaseId, topicId);
        return Ok(new { message = "Topic deleted successfully" });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession([FromBody] RecordTechSessionRequest request, [FromQuery] string userId = "demo_user")
    {
        if (request.DurationMinutes <= 0)
            return BadRequest(new { error = "Duration must be greater than zero." });

        await _techService.RecordSessionAsync(userId, request);
        return Ok(new { message = "Tech session recorded successfully" });
    }
}

public record CreateTechTopicRequest(string Title, string? Tag = "dev", int Order = 1);
