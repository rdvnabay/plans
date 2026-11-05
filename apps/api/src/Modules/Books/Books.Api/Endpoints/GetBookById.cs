using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed class GetBookByIdEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/{id:guid}", HandleAsync).WithName("GetBookById");
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        GetBookByIdQueryHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var book = await handler.HandleAsync(new GetBookByIdQuery(currentUser.Id, id), cancellationToken);
        return TypedResults.Ok(new { data = book });
    }
}
