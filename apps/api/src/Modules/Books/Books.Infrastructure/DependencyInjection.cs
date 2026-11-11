using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.BuildingBlocks.Infrastructure.Persistence;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Infrastructure.Persistence;
using PersonalHub.Modules.Books.Infrastructure.Repositories;

namespace PersonalHub.Modules.Books.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddBooksModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            services.AddModuleDbContext<BooksDbContext>(configuration, "books");
        }

        services.AddScoped<IBookRepository, BookRepository>();
        services.AddScoped<IBookAggregateRepository, BookAggregateRepository>();
        services.AddScoped<IBooksActivityRepository, BooksActivityRepository>();
        services.AddScoped<IBooksUnitOfWork, BooksUnitOfWork>();
        services.AddSingleton<IModuleModelConfiguration, BooksModelConfiguration>();
        return services;
    }

    public static async Task MigrateBooksDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<BooksDbContext>();
        await context.Database.MigrateAsync();
    }
}
