using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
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
        [FromServices] ICurrentUser currentUser)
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
            Notes = request.Notes
        };

        await _repository.AddAsync(session);
        return CreatedAtAction(nameof(GetAll), new { id = session.Id }, new { data = session });
    }
}
