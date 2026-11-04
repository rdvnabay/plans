using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;

namespace PersonalHub.Modules.Exams.Api.Endpoints.CreateMockExam;

internal static class CreateMockExamEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] CreateMockExamRequest request,
        [FromServices] CreateMockExamCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            request.ToCommand(currentUser.Id),
            cancellationToken);

        return Results.CreatedAtRoute(
            ExamsEndpoints.MockExamsRoute,
            new { type = result.ExamType },
            new { data = result });
    }
}