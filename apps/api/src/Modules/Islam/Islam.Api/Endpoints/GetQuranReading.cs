using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReading;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed record GetQuranReadingRequest(DateOnly From, DateOnly To);

internal sealed class GetQuranReadingEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/quran-reading", HandleAsync)
            .WithTags("Islam - Quran Reading");
    }

    private static async Task<IResult> HandleAsync(
        [AsParameters] GetQuranReadingRequest request,
        IQueryHandler<GetQuranReadingQuery, IReadOnlyList<QuranReadingProgressDayDto>> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new GetQuranReadingQuery(currentUser.Id, request.From, request.To), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
