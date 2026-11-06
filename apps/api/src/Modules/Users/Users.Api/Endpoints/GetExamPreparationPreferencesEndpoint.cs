using PersonalHub.Modules.Users.Application.Queries.GetExamPreparation;

namespace PersonalHub.Modules.Users.Api.Endpoints;

internal sealed class GetExamPreparationPreferencesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/api/v1/user-preferences/exam-preparation", HandleAsync)
            .WithTags("User Preferences");
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetExamPreparationPreferencesQuery, ExamPreparationPreferencesResponse?> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetExamPreparationPreferencesQuery(currentUser.Id),
            cancellationToken);

        return result is null
            ? TypedResults.Unauthorized()
            : TypedResults.Ok(new { data = result });
    }
}
