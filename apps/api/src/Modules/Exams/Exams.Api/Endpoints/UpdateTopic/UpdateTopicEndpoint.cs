using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.UpdateTopic;

internal static class UpdateTopicEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string subjectId,
        string topicId,
        [FromBody] UpdateTopicRequest request,
        [FromServices] UpdateExamTopicCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        ClaimsPrincipal user,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new(
                subjectId,
                topicId,
                currentUser.Id,
                user.IsInRole("Administrator"),
                request.Name,
                request.Order),
            cancellationToken);

        return Results.Ok(new
        {
            data = new ExamTopicResponse(
                result.Id,
                result.Name,
                result.Order,
                result.IsPersonal)
        });
    }
}