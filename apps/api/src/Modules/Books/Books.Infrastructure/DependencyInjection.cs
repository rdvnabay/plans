using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Domain.Books.Abstractions;
using PersonalHub.Modules.Books.Infrastructure.Persistence;
using PersonalHub.Modules.Books.Infrastructure.Repositories;

namespace PersonalHub.Modules.Books.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddBooksModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<IBookRepository, SqlBookRepository>();
        services.AddScoped<IBookAggregateRepository, SqlBookAggregateRepository>();
        services.AddScoped<IBooksActivityRepository, SqlBooksActivityRepository>();
        services.AddSingleton<IModuleModelConfiguration, BooksModelConfiguration>();
        return services;
    }
}
