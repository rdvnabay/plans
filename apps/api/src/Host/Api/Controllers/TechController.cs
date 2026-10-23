using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Api.Identity.Auth;
using PersonalHub.Application.Modules.Tech.Commands.AddTechProject;
using PersonalHub.Application.Modules.Tech.Commands.AddTechResource;
using PersonalHub.Application.Modules.Tech.Commands.AddTechTopic;
using PersonalHub.Application.Modules.Tech.Commands.DeleteTechProject;
using PersonalHub.Application.Modules.Tech.Commands.DeleteTechTopic;
using PersonalHub.Application.Modules.Tech.Commands.RecordTechSession;
using PersonalHub.Application.Modules.Tech.Commands.ToggleTechResource;
using PersonalHub.Application.Modules.Tech.Commands.UpdateTechTopic;
using PersonalHub.Application.Modules.Tech.Commands.UpdateTechTopicStatus;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Application.Modules.Tech.Queries.GetTechRoadmapSummary;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/tech")]
public class TechController : ControllerBase
{
    [HttpGet("roadmap")]
    public async Task<IActionResult> GetRoadmap(
        [FromServices] GetTechRoadmapSummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(new GetTechRoadmapSummaryQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = summary });
    }

    [HttpPut("topics/status")]
    public async Task<IActionResult> UpdateTopicStatus(
        [FromBody] UpdateTopicStatusRequest request,
        [FromServices] UpdateTechTopicStatusCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new UpdateTechTopicStatusCommand(currentUser.Id, request), cancellationToken);
        return Ok(new { message = "Topic status updated successfully" });
    }

    [HttpPost("resources")]
    [Authorize(Roles = AuthEndpoints.AdministratorRole)]
    public async Task<IActionResult> AddResource(
        [FromBody] CreateTechResourceRequest request,
        [FromServices] AddTechResourceCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new AddTechResourceCommand(currentUser.Id, request), cancellationToken);
        return CreatedAtAction(nameof(GetRoadmap), value: new { data = new { message = "Resource added successfully" } });
    }

    [HttpPatch("resources/{resourceId:guid}/toggle")]
    public async Task<IActionResult> ToggleResource(
        Guid resourceId,
        [FromServices] ToggleTechResourceCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new ToggleTechResourceCommand(currentUser.Id, resourceId), cancellationToken);
        return Ok(new { message = "Resource toggled successfully" });
    }

    [HttpPost("projects")]
    public async Task<IActionResult> AddProject(
        [FromBody] CreatePortfolioProjectRequest request,
        [FromServices] AddTechProjectCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var project = await handler.HandleAsync(new AddTechProjectCommand(currentUser.Id, request), cancellationToken);
        return CreatedAtAction(nameof(GetRoadmap), value: new { data = project });
    }

    [HttpDelete("projects/{projectId:guid}")]
    public async Task<IActionResult> DeleteProject(
        Guid projectId,
        [FromServices] DeleteTechProjectCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteTechProjectCommand(currentUser.Id, projectId), cancellationToken);
        return NoContent();
    }

    [HttpPost("phases/{phaseId}/topics")]
    [Authorize(Roles = AuthEndpoints.AdministratorRole)]
    public async Task<IActionResult> AddTopic(
        string phaseId,
        [FromBody] CreateTechTopicRequest request,
        [FromServices] AddTechTopicCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(
            new AddTechTopicCommand(currentUser.Id, phaseId, request.Title, request.Tag ?? "dev", request.Order),
            cancellationToken);
        return CreatedAtAction(nameof(GetRoadmap), value: new { data = created });
    }

    [HttpPut("phases/{phaseId}/topics/{topicId}")]
    [Authorize(Roles = AuthEndpoints.AdministratorRole)]
    public async Task<IActionResult> UpdateTopic(
        string phaseId,
        string topicId,
        [FromBody] CreateTechTopicRequest request,
        [FromServices] UpdateTechTopicCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new UpdateTechTopicCommand(currentUser.Id, phaseId, topicId, request.Title, request.Tag ?? "dev", request.Order),
            cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpDelete("phases/{phaseId}/topics/{topicId}")]
    [Authorize(Roles = AuthEndpoints.AdministratorRole)]
    public async Task<IActionResult> DeleteTopic(
        string phaseId,
        string topicId,
        [FromServices] DeleteTechTopicCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteTechTopicCommand(currentUser.Id, phaseId, topicId), cancellationToken);
        return NoContent();
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession(
        [FromBody] RecordTechSessionRequest request,
        [FromServices] RecordTechSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var sessionId = await handler.HandleAsync(new RecordTechSessionCommand(currentUser.Id, request), cancellationToken);
        return Created($"/api/v1/sessions/{sessionId}", new { data = new { id = sessionId }, message = "Tech session recorded successfully" });
    }
}
