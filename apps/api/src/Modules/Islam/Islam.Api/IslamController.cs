using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;
using PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;
using PersonalHub.Modules.Islam.Application.Commands.DeleteIslamNote;
using PersonalHub.Modules.Islam.Application.Commands.DeleteIslamTopic;
using PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;
using PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;
using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetIslamSummary;
using PersonalHub.Modules.Islam.Application.Queries.GetTopicNotes;

namespace PersonalHub.Modules.Islam.Api;

[ApiController]
[Route("api/v1/islam")]
public sealed class IslamController : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary(
        [FromServices] GetIslamSummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var summary = await handler.HandleAsync(new GetIslamSummaryQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = summary });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession(
        [FromBody] CreateIslamSessionRequest request,
        [FromServices] RecordIslamSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var sessionId = await handler.HandleAsync(new RecordIslamSessionCommand(currentUser.Id, request), cancellationToken);
        return Created($"/api/v1/sessions/{sessionId}", new { data = new { id = sessionId }, message = "Islam study session recorded successfully" });
    }

    [HttpPost("notes")]
    public async Task<IActionResult> AddNote(
        [FromBody] CreateIslamNoteRequest request,
        [FromServices] AddIslamNoteCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var created = await handler.HandleAsync(new AddIslamNoteCommand(currentUser.Id, request), cancellationToken);
        return CreatedAtAction(nameof(GetTopicNotes), new { topicId = request.TopicId }, new { data = created });
    }

    [HttpDelete("notes/{noteId:guid}")]
    public async Task<IActionResult> DeleteNote(
        Guid noteId,
        [FromServices] DeleteIslamNoteCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        await handler.HandleAsync(new DeleteIslamNoteCommand(currentUser.Id, noteId), cancellationToken);
        return NoContent();
    }

    [HttpGet("topics/{topicId}/notes")]
    public async Task<IActionResult> GetTopicNotes(
        string topicId,
        [FromServices] GetTopicNotesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var notes = await handler.HandleAsync(new GetTopicNotesQuery(currentUser.Id, topicId), cancellationToken);
        return Ok(new { data = notes });
    }

    [HttpPost("categories/{categoryId}/topics")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> AddTopic(
        string categoryId,
        [FromBody] CreateIslamTopicRequest request,
        [FromServices] AddIslamTopicCommandHandler handler,
        CancellationToken cancellationToken = default)
    {
        var created = await handler.HandleAsync(new AddIslamTopicCommand(categoryId, request), cancellationToken);
        return CreatedAtAction(nameof(GetSummary), value: new { data = created });
    }

    [HttpPut("categories/{categoryId}/topics/{topicId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> UpdateTopic(
        string categoryId,
        string topicId,
        [FromBody] CreateIslamTopicRequest request,
        [FromServices] UpdateIslamTopicCommandHandler handler,
        CancellationToken cancellationToken = default)
    {
        var updated = await handler.HandleAsync(new UpdateIslamTopicCommand(categoryId, topicId, request), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpDelete("categories/{categoryId}/topics/{topicId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> DeleteTopic(
        string categoryId,
        string topicId,
        [FromServices] DeleteIslamTopicCommandHandler handler,
        CancellationToken cancellationToken = default)
    {
        await handler.HandleAsync(new DeleteIslamTopicCommand(categoryId, topicId), cancellationToken);
        return NoContent();
    }
}
