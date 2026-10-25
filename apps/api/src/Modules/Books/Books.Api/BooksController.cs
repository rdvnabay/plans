using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Api.Contracts;
using PersonalHub.Modules.Books.Application.Commands.AddBookNote;
using PersonalHub.Modules.Books.Application.Commands.CreateBook;
using PersonalHub.Modules.Books.Application.Commands.DeleteBook;
using PersonalHub.Modules.Books.Application.Commands.DeleteReadingSession;
using PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;
using PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;
using PersonalHub.Modules.Books.Application.Commands.UpdateBook;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;
using PersonalHub.Modules.Books.Application.Queries.GetLibrarySummary;
namespace PersonalHub.Modules.Books.Api;

[ApiController]
[Route("api/v1/books")]
public sealed class BooksController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetSummary(

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<GetLibrarySummaryQueryHandler>();
        var result = await handler.HandleAsync(new GetLibrarySummaryQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(
        Guid id,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<GetBookByIdQueryHandler>();
        var book = await handler.HandleAsync(new GetBookByIdQuery(currentUser.Id, id), cancellationToken);
        return Ok(new { data = book });
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateBookRequest request,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<CreateBookCommandHandler>();
        var bookId = await handler.HandleAsync(new CreateBookCommand(currentUser.Id, request.Title, request.Author, request.Isbn, request.Category, request.TotalPages, request.Status), cancellationToken);
        var created = await HttpContext.RequestServices.GetRequiredService<GetBookByIdQueryHandler>()
            .HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, new { data = created });
    }

    [HttpPost("{id:guid}/sessions")]
    public async Task<IActionResult> RecordSession(
        Guid id,
        [FromBody] UpdateBookProgressRequest request,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<RecordReadingSessionCommandHandler>();
        var bookId = await handler.HandleAsync(new RecordReadingSessionCommand(currentUser.Id, id, request.StartPage, request.EndPage, request.NewCurrentPage, request.Notes, request.SessionDate, request.PlanBlockId), cancellationToken);
        var updated = await HttpContext.RequestServices.GetRequiredService<GetBookByIdQueryHandler>()
            .HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, new { data = updated });
    }

    /// <summary>Kitabın bir günlük okuma kaydını siler; kalınan sayfa kalan kayıtlara göre geri çekilir.</summary>
    [HttpDelete("{id:guid}/sessions/{sessionId:guid}")]
    public async Task<IActionResult> DeleteReadingSession(
        Guid id,
        Guid sessionId,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        await HttpContext.RequestServices.GetRequiredService<DeleteReadingSessionCommandHandler>().HandleAsync(new DeleteReadingSessionCommand(currentUser.Id, id, sessionId), cancellationToken);
        return NoContent();
    }

    [HttpPost("{id:guid}/reading-cycles")]
    public async Task<IActionResult> StartNewReadingCycle(
        Guid id,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<StartNewReadingCycleCommandHandler>();
        var bookId = await handler.HandleAsync(
            new StartNewReadingCycleCommand(currentUser.Id, id), cancellationToken);
        var updated = await HttpContext.RequestServices.GetRequiredService<GetBookByIdQueryHandler>()
            .HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, new { data = updated });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        [FromBody] UpdateBookRequest request,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<UpdateBookCommandHandler>();
        var bookId = await handler.HandleAsync(new UpdateBookCommand(currentUser.Id, id, request.Title, request.Author, request.Isbn, request.Category, request.TotalPages, request.CurrentPage, request.Status), cancellationToken);
        var updated = await HttpContext.RequestServices.GetRequiredService<GetBookByIdQueryHandler>()
            .HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        await HttpContext.RequestServices.GetRequiredService<DeleteBookCommandHandler>().HandleAsync(new DeleteBookCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }

    [HttpPost("{id:guid}/notes")]
    public async Task<IActionResult> AddNote(
        Guid id,
        [FromBody] AddBookNoteRequest request,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var note = await HttpContext.RequestServices.GetRequiredService<AddBookNoteCommandHandler>().HandleAsync(new AddBookNoteCommand(currentUser.Id, id, request.Content, request.PageNumber), cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, new { data = note });
    }
}
