using PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed record UpdateSubjectRequest(string Name, string? Icon);

internal sealed class UpdateSubjectEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/subjects/{subjectId}", HandleAsync)
            .RequireAuthorization(policy => policy.RequireRole("Administrator"));
    }

    private static async Task<IResult> HandleAsync(
        string subjectId,
        UpdateSubjectRequest request,
        UpdateExamSubjectCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new(subjectId, currentUser.Id, request.Name, request.Icon),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}
