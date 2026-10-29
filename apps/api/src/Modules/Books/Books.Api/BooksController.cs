using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Api.Contracts;
using PersonalHub.Modules.Books.Application.Commands.AddBookNote;
using PersonalHub.Modules.Books.Application.Commands.CreateBook;
using PersonalHub.Modules.Books.Application.Commands.DeleteBook;
using PersonalHub.Modules.Books.Application.Commands.DeleteReadingSession;
using PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;
using PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;
using PersonalHub.Modules.Books.Application.Commands.UpdateBook;
using PersonalHub.Modules.Books.Application.Contracts;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;
using PersonalHub.Modules.Books.Application.Queries.GetLibrarySummary;

namespace PersonalHub.Modules.Books.Api;

[ApiController]
[Route("api/v1/books")]
public sealed class BooksController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetSummary(
        [FromServices] GetLibrarySummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var summary = await handler.HandleAsync(new GetLibrarySummaryQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = summary });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(
        Guid id,
        [FromServices] GetBookByIdQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetBookByIdQuery(currentUser.Id, id), cancellationToken);
        return result.ToActionResult(book => Ok(new { data = book }));
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateBookRequest request,
        [FromServices] CreateBookCommandHandler handler,
        [FromServices] GetBookByIdQueryHandler getBookByIdHandler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var createResult = await handler.HandleAsync(new CreateBookCommand(currentUser.Id, request.Title, request.Author, request.Isbn, request.Category, request.TotalPages, request.Status), cancellationToken);
        return createResult.IsFailure
            ? createResult.Error.ToProblem()
            : await LoadBookAsync(createResult.Value, getBookByIdHandler, currentUser, cancellationToken,
                book => CreatedAtAction(nameof(GetById), new { id = book.Id }, new { data = book }));
    }

    [HttpPost("{id:guid}/sessions")]
    public async Task<IActionResult> RecordSession(
        Guid id,
        [FromBody] UpdateBookProgressRequest request,
        [FromServices] RecordReadingSessionCommandHandler handler,
        [FromServices] GetBookByIdQueryHandler getBookByIdHandler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var recordResult = await handler.HandleAsync(new RecordReadingSessionCommand(currentUser.Id, id, request.StartPage, request.EndPage, request.NewCurrentPage, request.Notes, request.SessionDate, request.PlanBlockId), cancellationToken);
        return recordResult.IsFailure
            ? recordResult.Error.ToProblem()
            : await LoadBookAsync(recordResult.Value, getBookByIdHandler, currentUser, cancellationToken,
                book => CreatedAtAction(nameof(GetById), new { id = book.Id }, new { data = book }));
    }

    /// <summary>Kitabın bir günlük okuma kaydını siler; kalınan sayfa kalan kayıtlara göre geri çekilir.</summary>
    [HttpDelete("{id:guid}/sessions/{sessionId:guid}")]
    public async Task<IActionResult> DeleteReadingSession(
        Guid id,
        Guid sessionId,
        [FromServices] DeleteReadingSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new DeleteReadingSessionCommand(currentUser.Id, id, sessionId), cancellationToken);
        return result.ToActionResult();
    }

    [HttpPost("{id:guid}/reading-cycles")]
    public async Task<IActionResult> StartNewReadingCycle(
        Guid id,
        [FromServices] StartNewReadingCycleCommandHandler handler,
        [FromServices] GetBookByIdQueryHandler getBookByIdHandler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var cycleResult = await handler.HandleAsync(
            new StartNewReadingCycleCommand(currentUser.Id, id), cancellationToken);
        return cycleResult.IsFailure
            ? cycleResult.Error.ToProblem()
            : await LoadBookAsync(cycleResult.Value, getBookByIdHandler, currentUser, cancellationToken,
                book => CreatedAtAction(nameof(GetById), new { id = book.Id }, new { data = book }));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        [FromBody] UpdateBookRequest request,
        [FromServices] UpdateBookCommandHandler handler,
        [FromServices] GetBookByIdQueryHandler getBookByIdHandler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var updateResult = await handler.HandleAsync(new UpdateBookCommand(currentUser.Id, id, request.Title, request.Author, request.Isbn, request.Category, request.TotalPages, request.CurrentPage, request.Status), cancellationToken);
        return updateResult.IsFailure
            ? updateResult.Error.ToProblem()
            : await LoadBookAsync(updateResult.Value, getBookByIdHandler, currentUser, cancellationToken,
                book => Ok(new { data = book }));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromServices] DeleteBookCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new DeleteBookCommand(currentUser.Id, id), cancellationToken);
        return result.ToActionResult();
    }

    [HttpPost("{id:guid}/notes")]
    public async Task<IActionResult> AddNote(
        Guid id,
        [FromBody] AddBookNoteRequest request,
        [FromServices] AddBookNoteCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new AddBookNoteCommand(currentUser.Id, id, request.Content, request.PageNumber), cancellationToken);
        return result.ToActionResult(note => CreatedAtAction(nameof(GetById), new { id }, new { data = note }));
    }

    /// <summary>Yazma sonrası güncel kitabı okur; okuma da başarısız olabilir, bu yüzden tek yerde çözülür.</summary>
    private async Task<IActionResult> LoadBookAsync(
        Guid id,
        GetBookByIdQueryHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken,
        Func<BookDetailDto, IActionResult> onSuccess)
    {
        var result = await handler.HandleAsync(new GetBookByIdQuery(currentUser.Id, id), cancellationToken);
        return result.IsSuccess ? onSuccess(result.Value) : result.Error.ToProblem();
    }
}
