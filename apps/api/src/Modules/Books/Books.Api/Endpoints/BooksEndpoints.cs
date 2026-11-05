using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Modules.Books.Api.Endpoints;

public static class BooksEndpoints
{
    private const string BaseRoute = "/api/v1/books";

    public static IEndpointRouteBuilder MapBooksEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var books = endpoints.MapGroup(BaseRoute);
        books.AddEndpointFilter<RequestValidationEndpointFilter>();
        books.MapEndpoints();
        return endpoints;
    }
}
