using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.StudySessions.Api.Endpoints.AdjustStudySession;
using PersonalHub.Modules.StudySessions.Api.Endpoints.CreateStudySession;
using PersonalHub.Modules.StudySessions.Api.Endpoints.DeleteStudySession;
using PersonalHub.Modules.StudySessions.Api.Endpoints.GetStudySessions;
using PersonalHub.Modules.StudySessions.Api.Endpoints.UpdateExamStudySession;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints;

/// <summary>StudySessions modülünün HTTP endpoint kayıtları.</summary>
public static class StudySessionsEndpoints
{
    private const string BaseRoute = "/api/v1/sessions";

    public static IEndpointRouteBuilder MapStudySessionsEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var sessions = endpoints.MapGroup(BaseRoute);
        sessions.AddEndpointFilter<RequestValidationEndpointFilter>();

        sessions.MapGet("", GetStudySessionsEndpoint.HandleAsync);
        sessions.MapPost("", CreateStudySessionEndpoint.HandleAsync);
        sessions.MapPut("/{id:guid}", UpdateExamStudySessionEndpoint.HandleAsync);
        sessions.MapPatch("/{id:guid}", AdjustStudySessionEndpoint.HandleAsync);
        sessions.MapDelete("/{id:guid}", DeleteStudySessionEndpoint.HandleAsync);

        return endpoints;
    }
}