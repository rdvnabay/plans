using FluentValidation;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Api.Contracts;
using PersonalHub.Modules.Books.Application.Commands.UpdateBook;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed record UpdateBookRequest(string Title, string Author, int TotalPages, int CurrentPage, BookStatus Status);

internal sealed class UpdateBookRequestValidator : AbstractValidator<UpdateBookRequest>
{
    public UpdateBookRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(250);
        RuleFor(request => request.Author).NotEmpty().MaximumLength(150);
        RuleFor(request => request.TotalPages).InclusiveBetween(1, 100000);
        RuleFor(request => request.CurrentPage).InclusiveBetween(0, 100000)
            .LessThanOrEqualTo(request => request.TotalPages);
        RuleFor(request => request.Status).IsInEnum();
    }
}

internal sealed class UpdateBookEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        UpdateBookRequest request,
        UpdateBookCommandHandler handler,
        GetBookByIdQueryHandler getBookByIdHandler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new UpdateBookCommand(currentUser.Id, id, request.Title, request.Author,
            request.TotalPages, request.CurrentPage, (int)request.Status);
        var bookId = await handler.HandleAsync(command, cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);
        return TypedResults.Ok(new { data = book });
    }
}
