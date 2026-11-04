using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Tech.Api.Endpoints.AddTechProject;
using PersonalHub.Modules.Tech.Api.Endpoints.AddTechResource;
using PersonalHub.Modules.Tech.Api.Endpoints.AddTechTopic;
using PersonalHub.Modules.Tech.Api.Endpoints.DeleteTechProject;
using PersonalHub.Modules.Tech.Api.Endpoints.DeleteTechTopic;
using PersonalHub.Modules.Tech.Api.Endpoints.GetTechRoadmap;
using PersonalHub.Modules.Tech.Api.Endpoints.RecordTechSession;
using PersonalHub.Modules.Tech.Api.Endpoints.ToggleTechResource;
using PersonalHub.Modules.Tech.Api.Endpoints.UpdateTechTopic;
using PersonalHub.Modules.Tech.Api.Endpoints.UpdateTechTopicStatus;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

/// <summary>Tech modülünün HTTP endpoint kayıtları.</summary>
public static class TechEndpoints
{
    private const string BaseRoute = "/api/v1/tech";

    public static IEndpointRouteBuilder MapTechEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var tech = endpoints
            .MapGroup(BaseRoute)
            .WithTags("Tech")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        tech.MapGet("/roadmap", GetTechRoadmapEndpoint.HandleAsync);
        tech.MapPut("/topics/status", UpdateTechTopicStatusEndpoint.HandleAsync);
        tech.MapPost("/resources", AddTechResourceEndpoint.HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = AuthorizationRoles.Administrator });
        tech.MapPatch("/resources/{resourceId:guid}/toggle", ToggleTechResourceEndpoint.HandleAsync);
        tech.MapPost("/projects", AddTechProjectEndpoint.HandleAsync);
        tech.MapDelete("/projects/{projectId:guid}", DeleteTechProjectEndpoint.HandleAsync);
        tech.MapPost("/phases/{phaseId}/topics", AddTechTopicEndpoint.HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = AuthorizationRoles.Administrator });
        tech.MapPut("/phases/{phaseId}/topics/{topicId}", UpdateTechTopicEndpoint.HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = AuthorizationRoles.Administrator });
        tech.MapDelete("/phases/{phaseId}/topics/{topicId}", DeleteTechTopicEndpoint.HandleAsync)
            .RequireAuthorization(new AuthorizeAttribute { Roles = AuthorizationRoles.Administrator });
        tech.MapPost("/sessions", RecordTechSessionEndpoint.HandleAsync);

        return endpoints;
    }
}