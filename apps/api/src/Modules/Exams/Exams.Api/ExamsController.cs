using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Api.Contracts;
using PersonalHub.Modules.Exams.Application.Commands.AddSubject;
using PersonalHub.Modules.Exams.Application.Commands.AddTopic;
using PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;
using PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;
using PersonalHub.Modules.Exams.Application.Commands.DeleteTopic;
using PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;
using PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Queries.GetAnalytics;
using PersonalHub.Modules.Exams.Application.Queries.GetCurriculum;
using PersonalHub.Modules.Exams.Application.Queries.GetMockExams;
using PersonalHub.Modules.Exams.Application.Queries.GetSummary;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api;

[ApiController]
[Route("api/v1/exams")]
public class ExamsController : ControllerBase
{
    [HttpGet("{type}/curriculum")]
    public async Task<IActionResult> GetCurriculum(ExamType type, [FromServices] GetExamCurriculumQueryHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var curriculum = await handler.HandleAsync(new GetExamCurriculumQuery(type, currentUser.Id), cancellationToken);
        return Ok(new { data = curriculum });
    }

    [HttpGet("{type}/summary")]
    public async Task<IActionResult> GetSummary(ExamType type, [FromServices] GetExamSummaryQueryHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(new GetExamSummaryQuery(currentUser.Id, type), cancellationToken);
        return Ok(new { data = summary });
    }

    [HttpGet("{type}/analytics")]
    public async Task<IActionResult> GetAnalytics(
        ExamType type,
        [FromServices] GetExamAnalyticsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] AnalyticsTimeframe timeframe = AnalyticsTimeframe.Daily,
        CancellationToken cancellationToken = default)
    {
        var analytics = await handler.HandleAsync(new GetExamAnalyticsQuery(currentUser.Id, type, timeframe), cancellationToken);
        return Ok(new { data = analytics });
    }

    [HttpGet("{type}/mock-exams")]
    public async Task<IActionResult> GetMockExams(ExamType type, [FromServices] GetMockExamsQueryHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var exams = await handler.HandleAsync(new GetMockExamsQuery(currentUser.Id, type), cancellationToken);
        return Ok(new { data = exams });
    }

    [HttpPost("mock-exams")]
    public async Task<IActionResult> CreateMockExam([FromBody] CreateMockExamRequest request, [FromServices] CreateMockExamCommandHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(new CreateMockExamCommand(currentUser.Id, new CreateMockExamInput(request.ExamType, request.Scope, request.Title, request.TakenAt, request.DurationMinutes, request.Notes, request.StudyNotes, request.ReviewTopics, request.Results)), cancellationToken);
        return CreatedAtAction(nameof(GetMockExams), new { type = created.ExamType }, new { data = created });
    }

    [HttpPost("{type}/subjects")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> AddSubject(ExamType type, [FromBody] CreateSubjectRequest request, [FromServices] AddExamSubjectCommandHandler handler, CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(new AddExamSubjectCommand(type, request.Name, request.Icon), cancellationToken);
        return CreatedAtAction(nameof(GetCurriculum), new { type }, new { data = created });
    }

    [HttpPut("subjects/{subjectId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> UpdateSubject(string subjectId, [FromBody] UpdateSubjectRequest request, [FromServices] UpdateExamSubjectCommandHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(new UpdateExamSubjectCommand(subjectId, currentUser.Id, request.Name, request.Icon), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpDelete("subjects/{subjectId}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> DeleteSubject(string subjectId, [FromServices] DeleteExamSubjectCommandHandler handler, CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteExamSubjectCommand(subjectId), cancellationToken);
        return NoContent();
    }

    [HttpPost("subjects/{subjectId}/topics")]
    public async Task<IActionResult> AddTopic(string subjectId, [FromBody] CreateTopicRequest request, [FromServices] AddExamTopicCommandHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var (examType, created) = await handler.HandleAsync(new AddExamTopicCommand(subjectId, currentUser.Id, request.Name, request.Order), cancellationToken);
        return CreatedAtAction(nameof(GetCurriculum), new { type = examType }, new { data = new ExamTopicResponse(created.Id, created.Name, created.Order, created.IsPersonal) });
    }

    [HttpPut("subjects/{subjectId}/topics/{topicId}")]
    public async Task<IActionResult> UpdateTopic(string subjectId, string topicId, [FromBody] CreateTopicRequest request, [FromServices] UpdateExamTopicCommandHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(new UpdateExamTopicCommand(subjectId, topicId, currentUser.Id, User.IsInRole("Administrator"), request.Name, request.Order), cancellationToken);
        return Ok(new { data = new ExamTopicResponse(updated.Id, updated.Name, updated.Order, updated.IsPersonal) });
    }

    [HttpDelete("subjects/{subjectId}/topics/{topicId}")]
    public async Task<IActionResult> DeleteTopic(string subjectId, string topicId, [FromServices] DeleteExamTopicCommandHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteExamTopicCommand(subjectId, topicId, currentUser.Id, User.IsInRole("Administrator")), cancellationToken);
        return NoContent();
    }
}
