using Microsoft.AspNetCore.Mvc;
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
    public async Task<IActionResult> GetAll([FromQuery] string userId = "demo_user")
    {
        var sessions = await _repository.GetAllAsync(userId);
        return Ok(new { data = sessions });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateStudySessionRequest request)
    {
        if (request.DurationMinutes <= 0)
        {
            return BadRequest(new { error = "Duration must be greater than zero." });
        }

        if (request.CorrectCount.HasValue && request.TotalCount.HasValue &&
            request.CorrectCount > request.TotalCount)
        {
            return BadRequest(new { error = "CorrectCount cannot be greater than TotalCount." });
        }

        var session = new StudySession
        {
            UserId = "demo_user",
            ModuleType = request.ModuleType,
            SubjectId = request.SubjectId,
            SubjectName = request.SubjectName,
            DurationMinutes = request.DurationMinutes,
            CorrectCount = request.CorrectCount,
            IncorrectCount = request.IncorrectCount,
            TotalCount = request.TotalCount,
            Notes = request.Notes
        };

        await _repository.AddAsync(session);
        return CreatedAtAction(nameof(GetAll), new { id = session.Id }, new { data = session });
    }
}
