using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Goals.Api.Contracts;
using PersonalHub.Modules.Goals.Application;

namespace PersonalHub.Modules.Goals.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddGoalsModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(GoalsController).Assembly);
        mvcBuilder.Services.AddGoalsApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<CreateGoalRequestValidator>();
        return mvcBuilder;
    }
}
