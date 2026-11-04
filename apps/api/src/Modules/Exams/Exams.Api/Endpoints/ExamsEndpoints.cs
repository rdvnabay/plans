using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Exams.Api.Endpoints.AddSubject;
using PersonalHub.Modules.Exams.Api.Endpoints.AddTopic;
using PersonalHub.Modules.Exams.Api.Endpoints.CreateMockExam;
using PersonalHub.Modules.Exams.Api.Endpoints.DeleteSubject;
using PersonalHub.Modules.Exams.Api.Endpoints.DeleteTopic;
using PersonalHub.Modules.Exams.Api.Endpoints.GetAnalytics;
using PersonalHub.Modules.Exams.Api.Endpoints.GetCurriculum;
using PersonalHub.Modules.Exams.Api.Endpoints.GetMockExams;
using PersonalHub.Modules.Exams.Api.Endpoints.GetSummary;
using PersonalHub.Modules.Exams.Api.Endpoints.UpdateSubject;
using PersonalHub.Modules.Exams.Api.Endpoints.UpdateTopic;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

public static class ExamsEndpoints
{
    public const string CurriculumRoute = "GetExamCurriculum";
    public const string MockExamsRoute = "GetMockExams";

    public static IEndpointRouteBuilder MapExamsEndpoints(
        this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints
            .MapGroup("/api/v1/exams")
            .WithTags("Exams")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        group.MapGet("/{type}/curriculum", GetCurriculumEndpoint.HandleAsync)
            .WithName(CurriculumRoute);

        group.MapGet("/{type}/summary", GetSummaryEndpoint.HandleAsync);
        group.MapGet("/{type}/analytics", GetAnalyticsEndpoint.HandleAsync);

        group.MapGet("/{type}/mock-exams", GetMockExamsEndpoint.HandleAsync)
            .WithName(MockExamsRoute);

        group.MapPost("/mock-exams", CreateMockExamEndpoint.HandleAsync);

        group.MapPost("/{type}/subjects", AddSubjectEndpoint.HandleAsync)
            .RequireAuthorization(policy => policy.RequireRole("Administrator"));

        group.MapPut("/subjects/{subjectId}", UpdateSubjectEndpoint.HandleAsync)
            .RequireAuthorization(policy => policy.RequireRole("Administrator"));

        group.MapDelete("/subjects/{subjectId}", DeleteSubjectEndpoint.HandleAsync)
            .RequireAuthorization(policy => policy.RequireRole("Administrator"));

        group.MapPost("/subjects/{subjectId}/topics", AddTopicEndpoint.HandleAsync);
        group.MapPut("/subjects/{subjectId}/topics/{topicId}", UpdateTopicEndpoint.HandleAsync);
        group.MapDelete("/subjects/{subjectId}/topics/{topicId}", DeleteTopicEndpoint.HandleAsync);

        return endpoints;
    }
}
