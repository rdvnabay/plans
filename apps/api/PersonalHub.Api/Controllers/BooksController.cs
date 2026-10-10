using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/books")]
public class BooksController : ControllerBase
{
    private readonly IBookService _bookService;

    public BooksController(IBookService bookService)
    {
        _bookService = bookService;
    }

    [HttpGet]
    public async Task<IActionResult> GetSummary([FromQuery] string userId = "demo_user")
    {
        var summary = await _bookService.GetLibrarySummaryAsync(userId);
        return Ok(new { data = summary });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        try
        {
            var book = await _bookService.GetBookByIdAsync(id);
            return Ok(new { data = book });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Book not found: {id}" });
        }
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBookRequest request, [FromQuery] string userId = "demo_user")
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            return BadRequest(new { error = "Book title is required." });

        if (request.TotalPages <= 0)
            return BadRequest(new { error = "Total pages must be greater than zero." });

        var created = await _bookService.CreateBookAsync(userId, request);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, new { data = created });
    }

    [HttpPost("{id:guid}/sessions")]
    public async Task<IActionResult> RecordSession(Guid id, [FromBody] UpdateBookProgressRequest request, [FromQuery] string userId = "demo_user")
    {
        if (request.DurationMinutes <= 0)
            return BadRequest(new { error = "Session duration must be greater than zero." });

        try
        {
            var updated = await _bookService.RecordReadingSessionAsync(userId, id, request);
            return Ok(new { data = updated });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Book not found: {id}" });
        }
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateBookRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            return BadRequest(new { error = "Book title is required." });

        if (request.TotalPages <= 0)
            return BadRequest(new { error = "Total pages must be greater than zero." });

        try
        {
            var updated = await _bookService.UpdateBookAsync(id, request);
            return Ok(new { data = updated });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Book not found: {id}" });
        }
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        await _bookService.DeleteBookAsync(id);
        return Ok(new { message = "Book deleted successfully" });
    }

    [HttpPost("{id:guid}/notes")]
    public async Task<IActionResult> AddNote(Guid id, [FromBody] AddNoteRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Content))
            return BadRequest(new { error = "Note content cannot be empty." });

        await _bookService.AddNoteAsync(id, request.Content, request.PageNumber);
        return Ok(new { message = "Note added successfully" });
    }
}

public record AddNoteRequest(string Content, int? PageNumber);
