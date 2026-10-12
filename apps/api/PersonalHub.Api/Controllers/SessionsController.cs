using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Application.Modules.StudySessions.Commands.DeleteStudySession;
using PersonalHub.Application.Modules.StudySessions.Commands.UpdateExamStudySession;
namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/sessions")]
public class SessionsController : ControllerBase
{
    private readonly IStudySessionRepository _repository;

    public SessionsController(IStudySessionRepository repository)
    {
        _repository = repository;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromServices] ICurrentUser currentUser)
    {
        var sessions = await _repository.GetAllAsync(currentUser.Id);
        return Ok(new { data = sessions });
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateStudySessionRequest request,
        [FromServices] ICurrentUser currentUser,
        [FromServices] TimeProvider timeProvider)
    {
        var emptyCount = request.EmptyCount ?? (request.TotalCount.HasValue
            ? Math.Max(0, request.TotalCount.Value - (request.CorrectCount ?? 0) - (request.IncorrectCount ?? 0))
            : null);

        var session = new StudySession
        {
            UserId = currentUser.Id,
            ModuleType = request.ModuleType,
            SubjectId = request.SubjectId,
            SubjectName = request.SubjectName,
            DurationMinutes = request.DurationMinutes,
            CorrectCount = request.CorrectCount,
            IncorrectCount = request.IncorrectCount,
            EmptyCount = emptyCount,
            TotalCount = request.TotalCount,
            Notes = request.Notes,
            CreatedAt = request.SessionDate?.UtcDateTime ?? timeProvider.GetUtcNow().UtcDateTime
        };

        await _repository.AddAsync(session);
        return CreatedAtAction(nameof(GetAll), new { id = session.Id }, new { data = session });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateExamSession(
        Guid id,
        [FromBody] UpdateExamStudySessionRequest request,
        [FromServices] ICurrentUser currentUser,
        [FromServices] UpdateExamStudySessionCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new UpdateExamStudySessionCommand(currentUser.Id, id, request), cancellationToken);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteExamSession(
        Guid id,
        [FromServices] ICurrentUser currentUser,
        [FromServices] DeleteStudySessionCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteStudySessionCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }
}
