using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Api.Endpoints.GetBookById;

internal static class GetBookByIdEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromServices] GetBookByIdQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var book = await handler.HandleAsync(new GetBookByIdQuery(currentUser.Id, id), cancellationToken);
        return Results.Ok(new { data = book });
    }
}
