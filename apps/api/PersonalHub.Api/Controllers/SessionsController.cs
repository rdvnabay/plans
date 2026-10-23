using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.StudySessions.Commands.AdjustStudySession;
using PersonalHub.Application.Modules.StudySessions.Commands.CreateStudySession;
using PersonalHub.Application.Modules.StudySessions.Commands.DeleteStudySession;
using PersonalHub.Application.Modules.StudySessions.Commands.UpdateExamStudySession;
using PersonalHub.Application.Modules.StudySessions.Contracts;
using PersonalHub.Application.Modules.StudySessions.Queries.GetStudySessions;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/sessions")]
public class SessionsController(
    GetStudySessionsQueryHandler getSessions,
    CreateStudySessionCommandHandler createSession,
    UpdateExamStudySessionCommandHandler updateExamSession,
    AdjustStudySessionCommandHandler adjustSession,
    DeleteStudySessionCommandHandler deleteSession) : ControllerBase
{
    /// <summary>Tüm kayıtlar; `date` verilirse yalnız o günün (kullanıcının saat dilimine göre) kayıtları.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] DateOnly? date, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var sessions = await getSessions.HandleAsync(new GetStudySessionsQuery(currentUser.Id, date), cancellationToken);
        return Ok(new { data = sessions });
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateStudySessionRequest request,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var session = await createSession.HandleAsync(new CreateStudySessionCommand(currentUser.Id, request), cancellationToken);
        return CreatedAtAction(nameof(GetAll), new { id = session.Id }, new { data = session });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateExamSession(
        Guid id,
        [FromBody] UpdateExamStudySessionRequest request,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await updateExamSession.HandleAsync(new UpdateExamStudySessionCommand(currentUser.Id, id, request), cancellationToken);
        return NoContent();
    }

    /// <summary>Kaydın zamanını, süresini veya düzenlenebilir içerik alanlarını düzeltir (gönderilmeyen alan değişmez).</summary>
    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Adjust(
        Guid id,
        [FromBody] AdjustStudySessionRequest request,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await adjustSession.HandleAsync(new AdjustStudySessionCommand(currentUser.Id, id, request), cancellationToken);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await deleteSession.HandleAsync(new DeleteStudySessionCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }
}
