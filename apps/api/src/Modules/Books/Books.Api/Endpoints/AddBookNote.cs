using FluentValidation;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.AddBookNote;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed record AddBookNoteRequest(string Content, int? PageNumber);

internal sealed class AddBookNoteRequestValidator : AbstractValidator<AddBookNoteRequest>
{
    public AddBookNoteRequestValidator()
    {
        RuleFor(request => request.Content).NotEmpty().MaximumLength(2000);
        RuleFor(request => request.PageNumber).GreaterThanOrEqualTo(0).When(request => request.PageNumber.HasValue);
    }
}

internal sealed class AddBookNoteEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/{id:guid}/notes", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        AddBookNoteRequest request,
        AddBookNoteCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var note = await handler.HandleAsync(
            new AddBookNoteCommand(currentUser.Id, id, request.Content, request.PageNumber),
            cancellationToken);
        return TypedResults.CreatedAtRoute(new { data = note }, "GetBookById", new { id });
    }
}
