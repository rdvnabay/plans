using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Books.Application.Commands.AddBookNote;
using PersonalHub.Modules.Books.Application.Commands.CreateBook;
using PersonalHub.Modules.Books.Application.Commands.DeleteBook;
using PersonalHub.Modules.Books.Application.Commands.DeleteReadingSession;
using PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;
using PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;
using PersonalHub.Modules.Books.Application.Commands.UpdateBook;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;
using PersonalHub.Modules.Books.Application.Queries.GetLibrarySummary;

namespace PersonalHub.Modules.Books.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddBooksApplication(this IServiceCollection services)
    {
        services.AddScoped<GetLibrarySummaryQueryHandler>();
        services.AddScoped<GetBookByIdQueryHandler>();
        services.AddScoped<CreateBookCommandHandler>();
        services.AddScoped<RecordReadingSessionCommandHandler>();
        services.AddScoped<StartNewReadingCycleCommandHandler>();
        services.AddScoped<UpdateBookCommandHandler>();
        services.AddScoped<DeleteBookCommandHandler>();
        services.AddScoped<DeleteReadingSessionCommandHandler>();
        services.AddScoped<AddBookNoteCommandHandler>();
        return services;
    }
}
