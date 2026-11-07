using PersonalHub.Modules.Exams.Application.Commands.AddSubject;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed record AddSubjectRequest(string Name, string? Icon);

internal sealed class AddSubjectEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/{type}/subjects", HandleAsync)
            .RequireAuthorization(policy => policy.RequireRole("Administrator"));
    }

    private static async Task<IResult> HandleAsync(
        string type,
        AddSubjectRequest request,
        ICommandHandler<AddExamSubjectCommand, ExamSubjectDto> handler,
        CancellationToken cancellationToken)
    {
        var examType = ExamTypeParser.Parse(type);

        var result = await handler.HandleAsync(
            new AddExamSubjectCommand(examType, request.Name, request.Icon),
            cancellationToken);

        return TypedResults.CreatedAtRoute(
            new { data = result },
            ExamsEndpoints.CurriculumRoute,
            new { type = examType.ToString().ToLowerInvariant() });
    }
}
