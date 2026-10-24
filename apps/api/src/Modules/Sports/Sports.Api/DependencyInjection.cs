using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Sports.Api.Contracts;
using PersonalHub.Modules.Sports.Application;

namespace PersonalHub.Modules.Sports.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddSportsModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(SportsController).Assembly);
        mvcBuilder.Services.AddSportsApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<CreateSportSessionRequestValidator>();
        return mvcBuilder;
    }
}
