using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Islam.Api.Endpoints.AddIslamNote;
using PersonalHub.Modules.Islam.Api.Endpoints.AddIslamTopic;
using PersonalHub.Modules.Islam.Api.Endpoints.DeleteIslamNote;
using PersonalHub.Modules.Islam.Api.Endpoints.DeleteIslamTopic;
using PersonalHub.Modules.Islam.Api.Endpoints.GetIslamSummary;
using PersonalHub.Modules.Islam.Api.Endpoints.GetTopicNotes;
using PersonalHub.Modules.Islam.Api.Endpoints.RecordIslamSession;
using PersonalHub.Modules.Islam.Api.Endpoints.UpdateIslamTopic;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

public static class IslamEndpoints
{
    public const string GetSummaryRouteName = "GetIslamSummary";

    public static IEndpointRouteBuilder MapIslamEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints
            .MapGroup("/api/v1/islam")
            .WithTags("Islam")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        group.MapGet("/summary", GetIslamSummaryEndpoint.HandleAsync)
            .WithName(GetSummaryRouteName);
        group.MapPost("/sessions", RecordIslamSessionEndpoint.HandleAsync);
        group.MapPost("/notes", AddIslamNoteEndpoint.HandleAsync);
        group.MapDelete("/notes/{noteId:guid}", DeleteIslamNoteEndpoint.HandleAsync);
        group.MapGet("/topics/{topicId}/notes", GetTopicNotesEndpoint.HandleAsync);

        var adminGroup = group
            .MapGroup("/categories/{categoryId}/topics")
            .RequireAuthorization(new AuthorizeAttribute { Roles = "Administrator" });

        adminGroup.MapPost("", AddIslamTopicEndpoint.HandleAsync);
        adminGroup.MapPut("/{topicId}", UpdateIslamTopicEndpoint.HandleAsync);
        adminGroup.MapDelete("/{topicId}", DeleteIslamTopicEndpoint.HandleAsync);

        return endpoints;
    }
}
