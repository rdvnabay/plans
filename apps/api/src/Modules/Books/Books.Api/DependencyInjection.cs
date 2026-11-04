using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Books.Api.Endpoints.CreateBook;
using PersonalHub.Modules.Books.Application;

namespace PersonalHub.Modules.Books.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddBooksModuleApi(this IServiceCollection services)
    {
        services.AddBooksApplication();
        services.AddValidatorsFromAssemblyContaining<CreateBookRequestValidator>();
        return services;
    }
}
