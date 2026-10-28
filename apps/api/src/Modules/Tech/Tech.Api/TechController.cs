using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Api.Contracts;
using PersonalHub.Modules.Tech.Application.Commands.AddTechProject;
using PersonalHub.Modules.Tech.Application.Commands.AddTechResource;
using PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;
using PersonalHub.Modules.Tech.Application.Commands.DeleteTechProject;
using PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;
using PersonalHub.Modules.Tech.Application.Commands.RecordTechSession;
using PersonalHub.Modules.Tech.Application.Commands.ToggleTechResource;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopicStatus;
using PersonalHub.Modules.Tech.Application.Queries.GetTechRoadmapSummary;

namespace PersonalHub.Modules.Tech.Api;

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
        await handler.HandleAsync(
            new UpdateTechTopicStatusCommand(currentUser.Id, request.TopicId, request.Status),
            cancellationToken);
        return Ok(new { message = "Topic status updated successfully" });
    }

    [HttpPost("resources")]
    [Authorize(Roles = AuthorizationRoles.Administrator)]
    public async Task<IActionResult> AddResource(
        [FromBody] CreateTechResourceRequest request,
        [FromServices] AddTechResourceCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new AddTechResourceCommand(currentUser.Id, request.TopicId, request.Title, request.Url, request.Type),
            cancellationToken);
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
        var project = await handler.HandleAsync(
            new AddTechProjectCommand(
                currentUser.Id,
                request.Title,
                request.Description,
                request.RepoUrl,
                request.LiveUrl,
                request.TechStack),
            cancellationToken);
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
    [Authorize(Roles = AuthorizationRoles.Administrator)]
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
    [Authorize(Roles = AuthorizationRoles.Administrator)]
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
    [Authorize(Roles = AuthorizationRoles.Administrator)]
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
        var sessionId = await handler.HandleAsync(
            new RecordTechSessionCommand(
                currentUser.Id,
                request.TopicId,
                request.TopicTitle,
                request.DurationMinutes,
                request.Notes),
            cancellationToken);
        return Created($"/api/v1/sessions/{sessionId}", new { data = new { id = sessionId }, message = "Tech session recorded successfully" });
    }
}
