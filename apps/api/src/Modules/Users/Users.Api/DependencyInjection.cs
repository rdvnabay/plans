using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Users.Api.Contracts;
using PersonalHub.Modules.Users.Application;

namespace PersonalHub.Modules.Users.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddUsersModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(UsersController).Assembly);
        mvcBuilder.Services.AddUsersApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<UpdateExamPreparationPreferencesRequestValidator>();
        return mvcBuilder;
    }
}
