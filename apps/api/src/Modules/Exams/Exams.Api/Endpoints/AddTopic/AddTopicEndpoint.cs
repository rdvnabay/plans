using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Application.Commands.AddTopic;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.AddTopic;

internal static class AddTopicEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string subjectId,
        [FromBody] AddTopicRequest request,
        [FromServices] AddExamTopicCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var (type, topic) = await handler.HandleAsync(
            new(subjectId, currentUser.Id, request.Name, request.Order),
            cancellationToken);

        return Results.CreatedAtRoute(
            ExamsEndpoints.CurriculumRoute,
            new { type },
            new
            {
                data = new ExamTopicResponse(
                    topic.Id,
                    topic.Name,
                    topic.Order,
                    topic.IsPersonal)
            });
    }
}