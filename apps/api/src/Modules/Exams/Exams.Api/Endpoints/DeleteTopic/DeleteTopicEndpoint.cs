using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Application.Commands.DeleteTopic;

namespace PersonalHub.Modules.Exams.Api.Endpoints.DeleteTopic;

internal static class DeleteTopicEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string subjectId,
        string topicId,
        [FromServices] DeleteExamTopicCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        ClaimsPrincipal user,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new(
                subjectId,
                topicId,
                currentUser.Id,
                user.IsInRole("Administrator")),
            cancellationToken);

        return Results.NoContent();
    }
}