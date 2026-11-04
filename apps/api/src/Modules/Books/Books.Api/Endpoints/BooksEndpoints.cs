using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Books.Api.Endpoints.AddBookNote;
using PersonalHub.Modules.Books.Api.Endpoints.CreateBook;
using PersonalHub.Modules.Books.Api.Endpoints.DeleteBook;
using PersonalHub.Modules.Books.Api.Endpoints.DeleteReadingSession;
using PersonalHub.Modules.Books.Api.Endpoints.GetBookById;
using PersonalHub.Modules.Books.Api.Endpoints.GetLibrarySummary;
using PersonalHub.Modules.Books.Api.Endpoints.RecordReadingSession;
using PersonalHub.Modules.Books.Api.Endpoints.StartNewReadingCycle;
using PersonalHub.Modules.Books.Api.Endpoints.UpdateBook;

namespace PersonalHub.Modules.Books.Api.Endpoints;

/// <summary>Books modülünün HTTP yüzeyi; route sabiti tek yerde tutulur.</summary>
public static class BooksEndpoints
{
    private const string BaseRoute = "/api/v1/books";

    public static IEndpointRouteBuilder MapBooksEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var books = endpoints.MapGroup(BaseRoute);
        books.AddEndpointFilter<RequestValidationEndpointFilter>();

        books.MapGet("", GetLibrarySummaryEndpoint.HandleAsync).WithName("GetLibrarySummary");
        books.MapGet("/{id:guid}", GetBookByIdEndpoint.HandleAsync).WithName("GetBookById");
        books.MapPost("", CreateBookEndpoint.HandleAsync);
        books.MapPost("/{id:guid}/sessions", RecordReadingSessionEndpoint.HandleAsync);
        books.MapDelete("/{id:guid}/sessions/{sessionId:guid}", DeleteReadingSessionEndpoint.HandleAsync);
        books.MapPost("/{id:guid}/reading-cycles", StartNewReadingCycleEndpoint.HandleAsync);
        books.MapPut("/{id:guid}", UpdateBookEndpoint.HandleAsync);
        books.MapDelete("/{id:guid}", DeleteBookEndpoint.HandleAsync);
        books.MapPost("/{id:guid}/notes", AddBookNoteEndpoint.HandleAsync);

        return endpoints;
    }
}
