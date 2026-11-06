namespace PersonalHub.Modules.StudySessions.Api.Endpoints;

internal sealed class GetStudySessionsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        DateOnly? date,
        IQueryHandler<GetStudySessionsQuery, IEnumerable<StudySessionResponse>> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var sessions = await handler.HandleAsync(
            new GetStudySessionsQuery(currentUser.Id, date),
            cancellationToken);

        return Results.Ok(new { data = sessions });
    }
}
