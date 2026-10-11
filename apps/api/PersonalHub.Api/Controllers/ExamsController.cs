using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Enums;
using PersonalHub.Application.DTOs;
namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/exams")]
public class ExamsController : ControllerBase
{
    private readonly IExamService _examService;

    public ExamsController(IExamService examService)
    {
        _examService = examService;
    }

    [HttpGet("{type}/curriculum")]
    public async Task<IActionResult> GetCurriculum(string type)
    {
        if (!Enum.TryParse<ExamType>(type, true, out var examType))
        {
            throw new ArgumentException($"Geçersiz sınav türü: {type}. Geçerli türler: tyt, ayt, kpss, lgs.", nameof(type));
        }

        var curriculum = await _examService.GetCurriculumAsync(examType);
        return Ok(new { data = curriculum });
    }

    [HttpGet("{type}/summary")]
    public async Task<IActionResult> GetSummary(string type, [FromServices] ICurrentUser currentUser)
    {
        if (!Enum.TryParse<ExamType>(type, true, out var examType))
        {
            throw new ArgumentException($"Geçersiz sınav türü: {type}. Geçerli türler: tyt, ayt, kpss, lgs.", nameof(type));
        }

        var summary = await _examService.GetExamSummaryAsync(currentUser.Id, examType);
        return Ok(new { data = summary });
    }

    [HttpGet("{type}/analytics")]
    public async Task<IActionResult> GetAnalytics(
        string type,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] string timeframe = "daily")
    {
        if (!Enum.TryParse<ExamType>(type, true, out var examType))
        {
            throw new ArgumentException($"Geçersiz sınav türü: {type}. Geçerli türler: tyt, ayt, kpss, lgs.", nameof(type));
        }

        var analytics = await _examService.GetExamAnalyticsAsync(currentUser.Id, examType, timeframe);
        return Ok(new { data = analytics });
    }

    [HttpPost("{type}/subjects")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> AddSubject(string type, [FromBody] CreateSubjectRequest request)
    {
        if (!Enum.TryParse<ExamType>(type, true, out var examType))
        {
            throw new ArgumentException($"Geçersiz sınav türü: {type}.", nameof(type));
        }

        var created = await _examService.AddSubjectAsync(examType, request.Name, request.Icon ?? "book");
        return Ok(new { data = created });
    }

    [HttpPut("subjects/{subjectId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> UpdateSubject(string subjectId, [FromBody] UpdateSubjectRequest request)
    {
        var updated = await _examService.UpdateSubjectAsync(subjectId, request.Name, request.Icon ?? "book");
        return Ok(new { data = updated });
    }

    [HttpDelete("subjects/{subjectId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> DeleteSubject(string subjectId)
    {
        await _examService.DeleteSubjectAsync(subjectId);
        return Ok(new { message = "Subject deleted successfully" });
    }

    [HttpPost("subjects/{subjectId}/topics")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> AddTopic(string subjectId, [FromBody] CreateTopicRequest request)
    {
        var created = await _examService.AddTopicAsync(subjectId, request.Name, request.Order);
        return Ok(new { data = created });
    }

    [HttpPut("subjects/{subjectId}/topics/{topicId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> UpdateTopic(string subjectId, string topicId, [FromBody] CreateTopicRequest request)
    {
        var updated = await _examService.UpdateTopicAsync(subjectId, topicId, request.Name, request.Order);
        return Ok(new { data = updated });
    }

    [HttpDelete("subjects/{subjectId}/topics/{topicId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> DeleteTopic(string subjectId, string topicId)
    {
        await _examService.DeleteTopicAsync(subjectId, topicId);
        return Ok(new { message = "Topic deleted successfully" });
    }
}
