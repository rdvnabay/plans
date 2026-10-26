using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Commands.DeleteQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReading;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingStart;

namespace PersonalHub.Modules.Islam.Api;

[ApiController]
[Route("api/v1/islam/quran-reading")]
public sealed class QuranReadingController : ControllerBase
{
    [HttpGet("progress")]
    public async Task<IActionResult> GetProgress(
        [FromServices] GetQuranReadingProgressQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetQuranReadingProgressQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpGet("start")]
    public async Task<IActionResult> GetStartPage(
        [FromQuery] DateOnly date,
        [FromServices] GetQuranReadingStartQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetQuranReadingStartQuery(currentUser.Id, date), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpGet]
    public async Task<IActionResult> GetRange(
        [FromQuery] DateOnly from,
        [FromQuery] DateOnly to,
        [FromServices] IValidator<GetQuranReadingQuery> validator,
        [FromServices] GetQuranReadingQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var query = new GetQuranReadingQuery(currentUser.Id, from, to);
        var validation = await validator.ValidateAsync(query, cancellationToken);
        if (!validation.IsValid)
            return BadRequest(new ValidationProblemDetails(validation.ToDictionary()));

        var result = await handler.HandleAsync(query, cancellationToken);
        return Ok(new { data = result });
    }

    [HttpPut]
    public async Task<IActionResult> RecordProgress(
        [FromBody] RecordQuranReadingRequest request,
        [FromServices] IValidator<RecordQuranReadingRequest> validator,
        [FromServices] RecordQuranReadingProgressCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var validation = await validator.ValidateAsync(request, cancellationToken);
        if (!validation.IsValid)
            return BadRequest(new ValidationProblemDetails(validation.ToDictionary()));

        var result = await handler.HandleAsync(new RecordQuranReadingProgressCommand(currentUser.Id, request), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpDelete("{readingId:guid}")]
    public async Task<IActionResult> DeleteProgress(
        Guid readingId,
        [FromServices] DeleteQuranReadingProgressCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var deleted = await handler.HandleAsync(new DeleteQuranReadingProgressCommand(currentUser.Id, readingId), cancellationToken);
        return deleted ? NoContent() : NotFound();
    }
}
