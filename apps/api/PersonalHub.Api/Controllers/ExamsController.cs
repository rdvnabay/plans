using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Api.Identity.Auth;
using PersonalHub.Application.Modules.Exams.Commands.AddSubject;
using PersonalHub.Application.Modules.Exams.Commands.AddTopic;
using PersonalHub.Application.Modules.Exams.Commands.CreateMockExam;
using PersonalHub.Application.Modules.Exams.Commands.DeleteSubject;
using PersonalHub.Application.Modules.Exams.Commands.DeleteTopic;
using PersonalHub.Application.Modules.Exams.Commands.UpdateSubject;
using PersonalHub.Application.Modules.Exams.Commands.UpdateTopic;
using PersonalHub.Application.Modules.Exams.Contracts;
using PersonalHub.Application.Modules.Exams.Queries.GetAnalytics;
using PersonalHub.Application.Modules.Exams.Queries.GetCurriculum;
using PersonalHub.Application.Modules.Exams.Queries.GetSummary;
using PersonalHub.Application.Time;
using PersonalHub.Domain.Exams;
namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/exams")]
public class ExamsController : ControllerBase
{
    private readonly PersonalHub.Application.Modules.Exams.Abstractions.IExamRepository _examRepository;
    private readonly GetExamCurriculumQueryHandler _getCurriculum;
    private readonly GetExamSummaryQueryHandler _getSummary;
    private readonly GetExamAnalyticsQueryHandler _getAnalytics;
    private readonly AddExamSubjectCommandHandler _addSubject;
    private readonly UpdateExamSubjectCommandHandler _updateSubject;
    private readonly DeleteExamSubjectCommandHandler _deleteSubject;
    private readonly AddExamTopicCommandHandler _addTopic;
    private readonly UpdateExamTopicCommandHandler _updateTopic;
    private readonly DeleteExamTopicCommandHandler _deleteTopic;
    private readonly CreateMockExamCommandHandler _createMockExam;

    public ExamsController(
        GetExamCurriculumQueryHandler getCurriculum,
        GetExamSummaryQueryHandler getSummary,
        GetExamAnalyticsQueryHandler getAnalytics,
        AddExamSubjectCommandHandler addSubject,
        UpdateExamSubjectCommandHandler updateSubject,
        DeleteExamSubjectCommandHandler deleteSubject,
        AddExamTopicCommandHandler addTopic,
        UpdateExamTopicCommandHandler updateTopic,
        DeleteExamTopicCommandHandler deleteTopic,
        CreateMockExamCommandHandler createMockExam,
        PersonalHub.Application.Modules.Exams.Abstractions.IExamRepository examRepository)
    {
        _getCurriculum = getCurriculum;
        _getSummary = getSummary;
        _getAnalytics = getAnalytics;
        _addSubject = addSubject;
        _updateSubject = updateSubject;
        _deleteSubject = deleteSubject;
        _addTopic = addTopic;
        _updateTopic = updateTopic;
        _deleteTopic = deleteTopic;
        _createMockExam = createMockExam;
        _examRepository = examRepository;
    }

    [HttpGet("{type}/curriculum")]
    public async Task<IActionResult> GetCurriculum(string type, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        if (!Enum.TryParse<ExamType>(type, true, out var examType))
        {
            throw new ArgumentException($"Geçersiz sınav türü: {type}. Geçerli türler: tyt, ayt, kpss, lgs.", nameof(type));
        }

        var curriculum = await _getCurriculum.HandleAsync(new GetExamCurriculumQuery(examType, currentUser.Id), cancellationToken);
        return Ok(new { data = curriculum });
    }

    [HttpGet("{type}/summary")]
    public async Task<IActionResult> GetSummary(string type, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        if (!Enum.TryParse<ExamType>(type, true, out var examType))
        {
            throw new ArgumentException($"Geçersiz sınav türü: {type}. Geçerli türler: tyt, ayt, kpss, lgs.", nameof(type));
        }

        var summary = await _getSummary.HandleAsync(new GetExamSummaryQuery(currentUser.Id, examType), cancellationToken);
        return Ok(new { data = summary });
    }

    [HttpGet("{type}/analytics")]
    public async Task<IActionResult> GetAnalytics(
        string type,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] string timeframe = AnalyticsTimeframeValues.Daily,
        CancellationToken cancellationToken = default)
    {
        if (!Enum.TryParse<ExamType>(type, true, out var examType))
        {
            throw new ArgumentException($"Geçersiz sınav türü: {type}. Geçerli türler: tyt, ayt, kpss, lgs.", nameof(type));
        }

        var analytics = await _getAnalytics.HandleAsync(new GetExamAnalyticsQuery(currentUser.Id, examType, timeframe), cancellationToken);
        return Ok(new { data = analytics });
    }

    [HttpGet("{type}/mock-exams")]
    public async Task<IActionResult> GetMockExams(string type, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        if (!Enum.TryParse<ExamType>(type, true, out var examType)) throw new ArgumentException($"Geçersiz sınav türü: {type}.", nameof(type));
        var exams = await _examRepository.GetMockExamsAsync(currentUser.Id, examType, cancellationToken);
        return Ok(new { data = exams.Select(PersonalHub.Application.Modules.Exams.Mapping.MockExamDtoFactory.From) });
    }

    [HttpPost("mock-exams")]
    public async Task<IActionResult> CreateMockExam([FromBody] CreateMockExamRequest request, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var created = await _createMockExam.HandleAsync(currentUser.Id, request, cancellationToken);
        return Ok(new { data = created });
    }

    [HttpPost("{type}/subjects")]
    [Authorize(Roles = AuthEndpoints.AdministratorRole)]
    public async Task<IActionResult> AddSubject(string type, [FromBody] CreateSubjectRequest request, CancellationToken cancellationToken)
    {
        if (!Enum.TryParse<ExamType>(type, true, out var examType))
        {
            throw new ArgumentException($"Geçersiz sınav türü: {type}.", nameof(type));
        }

        var created = await _addSubject.HandleAsync(new AddExamSubjectCommand(examType, request.Name, request.Icon), cancellationToken);
        return Ok(new { data = created });
    }

    [HttpPut("subjects/{subjectId}")]
    [Authorize(Roles = AuthEndpoints.AdministratorRole)]
    public async Task<IActionResult> UpdateSubject(string subjectId, [FromBody] UpdateSubjectRequest request, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var updated = await _updateSubject.HandleAsync(new UpdateExamSubjectCommand(subjectId, currentUser.Id, request.Name, request.Icon), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpDelete("subjects/{subjectId}")]
    [Authorize(Roles = AuthEndpoints.AdministratorRole)]
    public async Task<IActionResult> DeleteSubject(string subjectId, CancellationToken cancellationToken)
    {
        await _deleteSubject.HandleAsync(new DeleteExamSubjectCommand(subjectId), cancellationToken);
        return Ok(new { message = "Subject deleted successfully" });
    }

    [HttpPost("subjects/{subjectId}/topics")]
    public async Task<IActionResult> AddTopic(string subjectId, [FromBody] CreateTopicRequest request, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var created = await _addTopic.HandleAsync(new AddExamTopicCommand(subjectId, currentUser.Id, request.Name, request.Order), cancellationToken);
        return Ok(new { data = created });
    }

    [HttpPut("subjects/{subjectId}/topics/{topicId}")]
    public async Task<IActionResult> UpdateTopic(string subjectId, string topicId, [FromBody] CreateTopicRequest request, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var updated = await _updateTopic.HandleAsync(new UpdateExamTopicCommand(subjectId, topicId, currentUser.Id, User.IsInRole(AuthEndpoints.AdministratorRole), request.Name, request.Order), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpDelete("subjects/{subjectId}/topics/{topicId}")]
    public async Task<IActionResult> DeleteTopic(string subjectId, string topicId, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        await _deleteTopic.HandleAsync(new DeleteExamTopicCommand(subjectId, topicId, currentUser.Id, User.IsInRole(AuthEndpoints.AdministratorRole)), cancellationToken);
        return Ok(new { message = "Topic deleted successfully" });
    }
}
