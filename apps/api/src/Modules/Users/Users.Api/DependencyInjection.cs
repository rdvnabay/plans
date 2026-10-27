using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Users.Application;

namespace PersonalHub.Modules.Users.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddUsersModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(UserModulesController).Assembly);
        mvcBuilder.Services.AddUsersApplication();
        return mvcBuilder;
    }
}
