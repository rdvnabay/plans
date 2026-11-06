using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingStart;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed class GetQuranReadingStartEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/quran-reading/start", HandleAsync)
            .WithTags("Islam - Quran Reading");
    }

    private static async Task<IResult> HandleAsync(
        DateOnly date,
        IQueryHandler<GetQuranReadingStartQuery, QuranReadingStartDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new GetQuranReadingStartQuery(currentUser.Id, date), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
