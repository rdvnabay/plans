using PersonalHub.Modules.Exams.Application.Queries.GetCurriculum;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed class GetCurriculumEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/{type}/curriculum", HandleAsync)
            .WithName(ExamsEndpoints.CurriculumRoute);
    }

    private static async Task<IResult> HandleAsync(
        ExamType type,
        GetExamCurriculumQueryHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new(type, currentUser.Id), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
