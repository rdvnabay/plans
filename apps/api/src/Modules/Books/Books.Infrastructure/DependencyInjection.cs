using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Infrastructure;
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
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<BooksDbContext>(options => options.UseSqlServer(connectionString));
        }

        services.AddScoped<IBookRepository, SqlBookRepository>();
        services.AddScoped<IBookAggregateRepository, SqlBookAggregateRepository>();
        services.AddScoped<IBooksActivityRepository, SqlBooksActivityRepository>();
        services.AddScoped<BooksUnitOfWork>();
        services.AddScoped<IBooksUnitOfWork>(sp => sp.GetRequiredService<BooksUnitOfWork>());
        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<BooksUnitOfWork>());
        services.AddSingleton<IModuleModelConfiguration, BooksModelConfiguration>();
        return services;
    }
}
