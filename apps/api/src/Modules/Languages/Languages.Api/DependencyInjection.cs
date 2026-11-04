using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Languages.Api.Endpoints.CreateLanguageProfile;
using PersonalHub.Modules.Languages.Application;

namespace PersonalHub.Modules.Languages.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddLanguagesModuleApi(this IServiceCollection services)
    {
        services.AddLanguagesApplication();
        services.AddValidatorsFromAssemblyContaining<CreateLanguageProfileRequestValidator>();
        return services;
    }
}
