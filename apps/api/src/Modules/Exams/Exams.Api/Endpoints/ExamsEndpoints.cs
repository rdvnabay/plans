using Microsoft.AspNetCore.Builder; using Microsoft.AspNetCore.Http; using Microsoft.AspNetCore.Routing;
using PersonalHub.Modules.Exams.Api.Endpoints.GetCurriculum; using PersonalHub.Modules.Exams.Api.Endpoints.GetSummary; using PersonalHub.Modules.Exams.Api.Endpoints.GetAnalytics; using PersonalHub.Modules.Exams.Api.Endpoints.GetMockExams; using PersonalHub.Modules.Exams.Api.Endpoints.CreateMockExam; using PersonalHub.Modules.Exams.Api.Endpoints.AddSubject; using PersonalHub.Modules.Exams.Api.Endpoints.UpdateSubject; using PersonalHub.Modules.Exams.Api.Endpoints.DeleteSubject; using PersonalHub.Modules.Exams.Api.Endpoints.AddTopic; using PersonalHub.Modules.Exams.Api.Endpoints.UpdateTopic; using PersonalHub.Modules.Exams.Api.Endpoints.DeleteTopic;
namespace PersonalHub.Modules.Exams.Api.Endpoints;
public static class ExamsEndpoints {
public const string CurriculumRoute="GetExamCurriculum", MockExamsRoute="GetMockExams";
public static IEndpointRouteBuilder MapExamsEndpoints(this IEndpointRouteBuilder endpoints) {
var g=endpoints.MapGroup("/api/v1/exams").WithTags("Exams").AddEndpointFilter<RequestValidationFilter>();
g.MapGet("/{type}/curriculum",GetCurriculumEndpoint.HandleAsync).WithName(CurriculumRoute);
g.MapGet("/{type}/summary",GetSummaryEndpoint.HandleAsync);
g.MapGet("/{type}/analytics",GetAnalyticsEndpoint.HandleAsync);
g.MapGet("/{type}/mock-exams",GetMockExamsEndpoint.HandleAsync).WithName(MockExamsRoute);
g.MapPost("/mock-exams",CreateMockExamEndpoint.HandleAsync);
g.MapPost("/{type}/subjects",AddSubjectEndpoint.HandleAsync).RequireAuthorization(p=>p.RequireRole("Administrator"));
g.MapPut("/subjects/{subjectId}",UpdateSubjectEndpoint.HandleAsync).RequireAuthorization(p=>p.RequireRole("Administrator"));
g.MapDelete("/subjects/{subjectId}",DeleteSubjectEndpoint.HandleAsync).RequireAuthorization(p=>p.RequireRole("Administrator"));
g.MapPost("/subjects/{subjectId}/topics",AddTopicEndpoint.HandleAsync);
g.MapPut("/subjects/{subjectId}/topics/{topicId}",UpdateTopicEndpoint.HandleAsync);
g.MapDelete("/subjects/{subjectId}/topics/{topicId}",DeleteTopicEndpoint.HandleAsync);
return endpoints; } }