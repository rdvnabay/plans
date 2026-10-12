using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Application.Modules.Tech.GetTechRoadmapSummaryQuery;
using PersonalHub.Application.Modules.Tech.UpdateTechTopicStatusCommand;
using PersonalHub.Application.Modules.Tech.AddTechResourceCommand;
using PersonalHub.Application.Modules.Tech.ToggleTechResourceCommand;
using PersonalHub.Application.Modules.Tech.AddTechProjectCommand;
using PersonalHub.Application.Modules.Tech.DeleteTechProjectCommand;
using PersonalHub.Application.Modules.Tech.AddTechTopicCommand;
using PersonalHub.Application.Modules.Tech.UpdateTechTopicCommand;
using PersonalHub.Application.Modules.Tech.DeleteTechTopicCommand;
using PersonalHub.Application.Modules.Tech.RecordTechSessionCommand;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/tech")]
public class TechController(
    GetTechRoadmapSummaryQueryHandler getRoadmap,
    UpdateTechTopicStatusCommandHandler updateTopicStatus,
    AddTechResourceCommandHandler addResource,
    ToggleTechResourceCommandHandler toggleResource,
    AddTechProjectCommandHandler addProject,
    DeleteTechProjectCommandHandler deleteProject,
    AddTechTopicCommandHandler addTopic,
    UpdateTechTopicCommandHandler updateTopic,
    DeleteTechTopicCommandHandler deleteTopic,
    RecordTechSessionCommandHandler recordSession) : ControllerBase
{
    [HttpGet("roadmap")]
    public async Task<IActionResult> GetRoadmap([FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var summary = await getRoadmap.HandleAsync(currentUser.Id, cancellationToken);
        return Ok(new { data = summary });
    }

    [HttpPut("topics/status")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> UpdateTopicStatus([FromBody] UpdateTopicStatusRequest request, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        await updateTopicStatus.HandleAsync(currentUser.Id, request, cancellationToken);
        return Ok(new { message = "Topic status updated successfully" });
    }

    [HttpPost("resources")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> AddResource([FromBody] CreateTechResourceRequest request, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        await addResource.HandleAsync(currentUser.Id, request, cancellationToken);
        return Ok(new { message = "Resource added successfully" });
    }

    [HttpPatch("resources/{resourceId:guid}/toggle")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> ToggleResource(Guid resourceId, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        await toggleResource.HandleAsync(currentUser.Id, resourceId, cancellationToken);
        return Ok(new { message = "Resource toggled successfully" });
    }

    [HttpPost("projects")]
    public async Task<IActionResult> AddProject([FromBody] CreatePortfolioProjectRequest request, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var project = await addProject.HandleAsync(currentUser.Id, request, cancellationToken);
        return Ok(new { data = project });
    }

    [HttpDelete("projects/{projectId:guid}")]
    public async Task<IActionResult> DeleteProject(Guid projectId, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        await deleteProject.HandleAsync(currentUser.Id, projectId, cancellationToken);
        return Ok(new { message = "Project deleted successfully" });
    }

    [HttpPost("phases/{phaseId}/topics")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> AddTopic(string phaseId, [FromBody] CreateTechTopicRequest request, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var created = await addTopic.HandleAsync(currentUser.Id, phaseId, request.Title, request.Tag ?? "dev", request.Order, cancellationToken);
        return Ok(new { data = created });
    }

    [HttpPut("phases/{phaseId}/topics/{topicId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> UpdateTopic(string phaseId, string topicId, [FromBody] CreateTechTopicRequest request, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var updated = await updateTopic.HandleAsync(currentUser.Id, phaseId, topicId, request.Title, request.Tag ?? "dev", request.Order, cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpDelete("phases/{phaseId}/topics/{topicId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> DeleteTopic(string phaseId, string topicId, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        await deleteTopic.HandleAsync(currentUser.Id, phaseId, topicId, cancellationToken);
        return Ok(new { message = "Topic deleted successfully" });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession([FromBody] RecordTechSessionRequest request, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        await recordSession.HandleAsync(currentUser.Id, request, cancellationToken);
        return Ok(new { message = "Tech session recorded successfully" });
    }
}
