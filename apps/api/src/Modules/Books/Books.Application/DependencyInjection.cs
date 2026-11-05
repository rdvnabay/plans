using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Domain.Books.Abstractions;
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
        services.AddScoped<IValidator<CreateBookCommand>, CreateBookCommandValidator>();
        services.AddScoped<IValidator<UpdateBookCommand>, UpdateBookCommandValidator>();
        services.AddScoped<IValidator<RecordReadingSessionCommand>, RecordReadingSessionCommandValidator>();
        services.AddScoped<IValidator<AddBookNoteCommand>, AddBookNoteCommandValidator>();
        services.AddScoped(provider => new GetLibrarySummaryQueryHandler(
            provider.GetRequiredService<IBookRepository>(),
            provider.GetRequiredService<IBooksActivityRepository>()));
        services.AddScoped(provider => new GetBookByIdQueryHandler(
            provider.GetRequiredService<IBookRepository>(),
            provider.GetRequiredService<IBooksActivityRepository>()));
        services.AddScoped(provider => new CreateBookCommandHandler(
            provider.GetRequiredService<IBookAggregateRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<CreateBookCommand>>()));
        services.AddScoped(provider => new RecordReadingSessionCommandHandler(
            provider.GetRequiredService<IBookAggregateRepository>(),
            provider.GetRequiredService<IBooksActivityRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<RecordReadingSessionCommand>>()));
        services.AddScoped(provider => new StartNewReadingCycleCommandHandler(
            provider.GetRequiredService<IBookAggregateRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>()));
        services.AddScoped(provider => new UpdateBookCommandHandler(
            provider.GetRequiredService<IBookAggregateRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<UpdateBookCommand>>()));
        services.AddScoped(provider => new DeleteBookCommandHandler(
            provider.GetRequiredService<IBookAggregateRepository>(),
            provider.GetRequiredService<IUnitOfWork>()));
        services.AddScoped(provider => new DeleteReadingSessionCommandHandler(
            provider.GetRequiredService<IBookAggregateRepository>(),
            provider.GetRequiredService<IBooksActivityRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>()));
        services.AddScoped(provider => new AddBookNoteCommandHandler(
            provider.GetRequiredService<IBookAggregateRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<AddBookNoteCommand>>()));
        return services;
    }
}
