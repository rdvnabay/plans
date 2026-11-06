using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Commands.AddBookNote;
using PersonalHub.Modules.Books.Application.Commands.CreateBook;
using PersonalHub.Modules.Books.Application.Commands.DeleteBook;
using PersonalHub.Modules.Books.Application.Commands.DeleteReadingSession;
using PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;
using PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;
using PersonalHub.Modules.Books.Application.Commands.UpdateBook;
using PersonalHub.Modules.Books.Application.Contracts;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;
using PersonalHub.Modules.Books.Application.Queries.GetLibrarySummary;

namespace PersonalHub.Modules.Books.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddBooksModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<CreateBookCommand>, CreateBookCommandValidator>();
        services.AddScoped<IValidator<UpdateBookCommand>, UpdateBookCommandValidator>();
        services.AddScoped<IValidator<RecordReadingSessionCommand>, RecordReadingSessionCommandValidator>();
        services.AddScoped<IValidator<AddBookNoteCommand>, AddBookNoteCommandValidator>();

        services.AddQueryHandler<GetLibrarySummaryQuery, LibrarySummaryDto, GetLibrarySummaryQueryHandler>();
        services.AddQueryHandler<GetBookByIdQuery, BookDetailDto, GetBookByIdQueryHandler>();

        services.AddCommandHandler<CreateBookCommand, Guid, CreateBookCommandHandler>();
        services.AddCommandHandler<RecordReadingSessionCommand, Guid, RecordReadingSessionCommandHandler>();
        services.AddCommandHandler<StartNewReadingCycleCommand, Guid, StartNewReadingCycleCommandHandler>();
        services.AddCommandHandler<UpdateBookCommand, Guid, UpdateBookCommandHandler>();
        services.AddCommandHandler<DeleteBookCommand, DeleteBookCommandHandler>();
        services.AddCommandHandler<DeleteReadingSessionCommand, DeleteReadingSessionCommandHandler>();
        services.AddCommandHandler<AddBookNoteCommand, BookNoteDto, AddBookNoteCommandHandler>();

        return services;
    }
}
