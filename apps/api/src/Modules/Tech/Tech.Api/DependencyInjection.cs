using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Tech.Api.Contracts;
using PersonalHub.Modules.Tech.Application;

namespace PersonalHub.Modules.Tech.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddTechModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(TechController).Assembly);
        mvcBuilder.Services.AddTechApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<CreateTechResourceRequestValidator>();
        return mvcBuilder;
    }
}
