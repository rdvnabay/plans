using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Modules.Books.Commands.AddBookNote;
using PersonalHub.Application.Modules.Books.Commands.CreateBook;
using PersonalHub.Application.Modules.Books.Commands.DeleteBook;
using PersonalHub.Application.Modules.Books.Commands.RecordReadingSession;
using PersonalHub.Application.Modules.Books.Commands.UpdateBook;
using PersonalHub.Application.Modules.Books.Queries.GetBookById;
using PersonalHub.Application.Modules.Books.Queries.GetLibrarySummary;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/books")]
public sealed class BooksController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetSummary(
        [FromServices] GetLibrarySummaryQueryHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetLibrarySummaryQuery(userId), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(
        Guid id,
        [FromServices] GetBookByIdQueryHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        try
        {
            var book = await handler.HandleAsync(new GetBookByIdQuery(userId, id), cancellationToken);
            return Ok(new { data = book });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Book not found: {id}" });
        }
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateBookRequest request,
        [FromServices] CreateBookCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        var created = await handler.HandleAsync(new CreateBookCommand(userId, request), cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, new { data = created });
    }

    [HttpPost("{id:guid}/sessions")]
    public async Task<IActionResult> RecordSession(
        Guid id,
        [FromBody] UpdateBookProgressRequest request,
        [FromServices] RecordReadingSessionCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        try
        {
            var updated = await handler.HandleAsync(new RecordReadingSessionCommand(userId, id, request), cancellationToken);
            return Ok(new { data = updated });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Book not found: {id}" });
        }
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        [FromBody] UpdateBookRequest request,
        [FromServices] UpdateBookCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        try
        {
            var updated = await handler.HandleAsync(new UpdateBookCommand(userId, id, request), cancellationToken);
            return Ok(new { data = updated });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Book not found: {id}" });
        }
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromServices] DeleteBookCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        try
        {
            await handler.HandleAsync(new DeleteBookCommand(userId, id), cancellationToken);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Book not found: {id}" });
        }
    }

    [HttpPost("{id:guid}/notes")]
    public async Task<IActionResult> AddNote(
        Guid id,
        [FromBody] AddBookNoteRequest request,
        [FromServices] AddBookNoteCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        try
        {
            await handler.HandleAsync(new AddBookNoteCommand(userId, id, request.Content, request.PageNumber), cancellationToken);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Book not found: {id}" });
        }
    }
}
