using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using PersonalHub.Api.Identity;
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
    public async Task<IActionResult> GetRoadmap([FromServices] ICurrentUser currentUser)
    {
        var summary = await _techService.GetSummaryAsync(currentUser.Id);
        return Ok(new { data = summary });
    }

    [HttpPut("topics/status")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> UpdateTopicStatus([FromBody] UpdateTopicStatusRequest request, [FromServices] ICurrentUser currentUser)
    {
        await _techService.UpdateTopicStatusAsync(currentUser.Id, request);
        return Ok(new { message = "Topic status updated successfully" });
    }

    [HttpPost("resources")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> AddResource([FromBody] CreateTechResourceRequest request, [FromServices] ICurrentUser currentUser)
    {
        await _techService.AddResourceAsync(currentUser.Id, request);
        return Ok(new { message = "Resource added successfully" });
    }

    [HttpPatch("resources/{resourceId:guid}/toggle")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> ToggleResource(Guid resourceId, [FromServices] ICurrentUser currentUser)
    {
        await _techService.ToggleResourceAsync(currentUser.Id, resourceId);
        return Ok(new { message = "Resource toggled successfully" });
    }

    [HttpPost("projects")]
    public async Task<IActionResult> AddProject([FromBody] CreatePortfolioProjectRequest request, [FromServices] ICurrentUser currentUser)
    {
        var project = await _techService.AddProjectAsync(currentUser.Id, request);
        return Ok(new { data = project });
    }

    [HttpDelete("projects/{projectId:guid}")]
    public async Task<IActionResult> DeleteProject(Guid projectId, [FromServices] ICurrentUser currentUser)
    {
        await _techService.DeleteProjectAsync(currentUser.Id, projectId);
        return Ok(new { message = "Project deleted successfully" });
    }

    [HttpPost("phases/{phaseId}/topics")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> AddTopic(string phaseId, [FromBody] CreateTechTopicRequest request, [FromServices] ICurrentUser currentUser)
    {
        var created = await _techService.AddTopicAsync(currentUser.Id, phaseId, request.Title, request.Tag ?? "dev", request.Order);
        return Ok(new { data = created });
    }

    [HttpPut("phases/{phaseId}/topics/{topicId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> UpdateTopic(string phaseId, string topicId, [FromBody] CreateTechTopicRequest request, [FromServices] ICurrentUser currentUser)
    {
        var updated = await _techService.UpdateTopicAsync(currentUser.Id, phaseId, topicId, request.Title, request.Tag ?? "dev", request.Order);
        return Ok(new { data = updated });
    }

    [HttpDelete("phases/{phaseId}/topics/{topicId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> DeleteTopic(string phaseId, string topicId, [FromServices] ICurrentUser currentUser)
    {
        await _techService.DeleteTopicAsync(currentUser.Id, phaseId, topicId);
        return Ok(new { message = "Topic deleted successfully" });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession([FromBody] RecordTechSessionRequest request, [FromServices] ICurrentUser currentUser)
    {
        await _techService.RecordSessionAsync(currentUser.Id, request);
        return Ok(new { message = "Tech session recorded successfully" });
    }
}
