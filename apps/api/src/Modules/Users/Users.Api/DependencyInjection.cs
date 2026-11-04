using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Users.Api.Contracts;
using PersonalHub.Modules.Users.Application;

namespace PersonalHub.Modules.Users.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddUsersModuleApi(this IServiceCollection services)
    {
        services.AddUsersApplication();
        services.AddValidatorsFromAssemblyContaining<UpdateExamPreparationPreferencesRequestValidator>();
        return services;
    }
}
