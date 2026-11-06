using PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed class DeleteSubjectEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/subjects/{subjectId}", HandleAsync)
            .RequireAuthorization(policy => policy.RequireRole("Administrator"));
    }

    private static async Task<IResult> HandleAsync(
        string subjectId,
        ICommandHandler<DeleteExamSubjectCommand> handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteExamSubjectCommand(subjectId), cancellationToken);
        return TypedResults.NoContent();
    }
}
