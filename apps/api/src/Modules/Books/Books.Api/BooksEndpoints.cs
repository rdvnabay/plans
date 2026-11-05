using PersonalHub.BuildingBlocks.Validation;

namespace PersonalHub.Modules.Books.Api;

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
