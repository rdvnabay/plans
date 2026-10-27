using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.StudySessions.Api.Contracts;
using PersonalHub.Modules.StudySessions.Application.Commands.AdjustStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.CreateStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.DeleteStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.UpdateExamStudySession;
using PersonalHub.Modules.StudySessions.Application.Queries.GetStudySessions;

namespace PersonalHub.Modules.StudySessions.Api;

[ApiController]
[Route("api/v1/sessions")]
public sealed class SessionsController(ICurrentUser currentUser) : ControllerBase
{
    /// <summary>Tüm kayıtlar; `date` verilirse yalnız o günün (kullanıcının saat dilimine göre) kayıtları.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] DateOnly? date,
        [FromServices] GetStudySessionsQueryHandler handler,
        CancellationToken cancellationToken)
    {
        var sessions = await handler.HandleAsync(new GetStudySessionsQuery(currentUser.Id, date), cancellationToken);
        return Ok(new { data = sessions });
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateStudySessionRequest request,
        [FromServices] CreateStudySessionCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(
            new CreateStudySessionCommand(
                currentUser.Id,
                request.ModuleType,
                request.SubjectId,
                request.SubjectName,
                request.DurationMinutes,
                request.CorrectCount,
                request.IncorrectCount,
                request.EmptyCount,
                request.TotalCount,
                request.Notes,
                request.SessionDate,
                request.PlanBlockId),
            cancellationToken);
        return Created($"/api/v1/sessions/{created.Id}", new { data = created });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateExamSession(
        Guid id,
        [FromBody] UpdateExamStudySessionRequest request,
        [FromServices] UpdateExamStudySessionCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new UpdateExamStudySessionCommand(
                currentUser.Id,
                id,
                request.DurationMinutes,
                request.CorrectCount,
                request.IncorrectCount,
                request.EmptyCount,
                request.Notes),
            cancellationToken);
        return NoContent();
    }

    /// <summary>Kaydın zamanını, süresini veya düzenlenebilir içerik alanlarını düzeltir (gönderilmeyen alan değişmez).</summary>
    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Adjust(
        Guid id,
        [FromBody] AdjustStudySessionRequest request,
        [FromServices] AdjustStudySessionCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new AdjustStudySessionCommand(
                currentUser.Id,
                id,
                request.SessionDate,
                request.DurationMinutes,
                request.SubjectName,
                request.StartPage,
                request.EndPage,
                request.Notes),
            cancellationToken);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromServices] DeleteStudySessionCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteStudySessionCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }
}
