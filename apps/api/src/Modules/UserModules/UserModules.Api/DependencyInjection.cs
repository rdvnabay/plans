using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.UserModules.Application;

namespace PersonalHub.Modules.UserModules.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddUserModulesModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(UserModulesController).Assembly);
        mvcBuilder.Services.AddUserModulesApplication();
        return mvcBuilder;
    }
}
