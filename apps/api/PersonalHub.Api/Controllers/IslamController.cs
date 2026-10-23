using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Api.Identity.Auth;
using PersonalHub.Application.Modules.Islam.Commands.AddIslamNote;
using PersonalHub.Application.Modules.Islam.Commands.AddIslamTopic;
using PersonalHub.Application.Modules.Islam.Commands.DeleteIslamNote;
using PersonalHub.Application.Modules.Islam.Commands.DeleteIslamTopic;
using PersonalHub.Application.Modules.Islam.Commands.RecordIslamSession;
using PersonalHub.Application.Modules.Islam.Commands.UpdateIslamTopic;
using PersonalHub.Application.Modules.Islam.Contracts;
using PersonalHub.Application.Modules.Islam.Queries.GetIslamSummary;
using PersonalHub.Application.Modules.Islam.Queries.GetTopicNotes;
namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/islam")]
public class IslamController : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary(
        [FromServices] GetIslamSummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(new GetIslamSummaryQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = summary });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession(
        [FromBody] CreateIslamSessionRequest request,
        [FromServices] RecordIslamSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var sessionId = await handler.HandleAsync(new RecordIslamSessionCommand(currentUser.Id, request), cancellationToken);
        return Created($"/api/v1/sessions/{sessionId}", new { data = new { id = sessionId }, message = "Islam study session recorded successfully" });
    }

    [HttpPost("notes")]
    public async Task<IActionResult> AddNote(
        [FromBody] CreateIslamNoteRequest request,
        [FromServices] AddIslamNoteCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(new AddIslamNoteCommand(currentUser.Id, request), cancellationToken);
        return CreatedAtAction(nameof(GetTopicNotes), new { topicId = request.TopicId }, new { data = created });
    }

    [HttpDelete("notes/{noteId:guid}")]
    public async Task<IActionResult> DeleteNote(
        Guid noteId,
        [FromServices] DeleteIslamNoteCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteIslamNoteCommand(currentUser.Id, noteId), cancellationToken);
        return NoContent();
    }

    [HttpGet("topics/{topicId}/notes")]
    public async Task<IActionResult> GetTopicNotes(
        string topicId,
        [FromServices] GetTopicNotesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var notes = await handler.HandleAsync(new GetTopicNotesQuery(currentUser.Id, topicId), cancellationToken);
        return Ok(new { data = notes });
    }

    [HttpPost("categories/{categoryId}/topics")]
    [Authorize(Roles = AuthEndpoints.AdministratorRole)]
    public async Task<IActionResult> AddTopic(
        string categoryId,
        [FromBody] CreateIslamTopicRequest request,
        [FromServices] AddIslamTopicCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(new AddIslamTopicCommand(categoryId, request), cancellationToken);
        return CreatedAtAction(nameof(GetSummary), value: new { data = created });
    }

    [HttpPut("categories/{categoryId}/topics/{topicId}")]
    [Authorize(Roles = AuthEndpoints.AdministratorRole)]
    public async Task<IActionResult> UpdateTopic(
        string categoryId,
        string topicId,
        [FromBody] CreateIslamTopicRequest request,
        [FromServices] UpdateIslamTopicCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new UpdateIslamTopicCommand(categoryId, topicId, request), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpDelete("categories/{categoryId}/topics/{topicId}")]
    [Authorize(Roles = AuthEndpoints.AdministratorRole)]
    public async Task<IActionResult> DeleteTopic(
        string categoryId,
        string topicId,
        [FromServices] DeleteIslamTopicCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteIslamTopicCommand(categoryId, topicId), cancellationToken);
        return NoContent();
    }
}
