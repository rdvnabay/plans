using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application;
using PersonalHub.Modules.Books.Api.Endpoints;

namespace PersonalHub.Modules.Books.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddBooksModuleApi(this IServiceCollection services)
    {
        services.AddBooksApplication();
        services.AddValidatorsFromAssemblyContaining<UpdateBookRequestValidator>();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
