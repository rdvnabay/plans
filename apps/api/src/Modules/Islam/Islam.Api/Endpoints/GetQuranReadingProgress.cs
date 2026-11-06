using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingProgress;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed class GetQuranReadingProgressEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/quran-reading/progress", HandleAsync)
            .WithTags("Islam - Quran Reading");
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetQuranReadingProgressQuery, QuranReadingProgressDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new GetQuranReadingProgressQuery(currentUser.Id), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
