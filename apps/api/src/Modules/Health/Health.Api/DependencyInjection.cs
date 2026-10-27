using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Health.Api.Contracts;
using PersonalHub.Modules.Health.Application;

namespace PersonalHub.Modules.Health.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddHealthModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(HealthController).Assembly);
        mvcBuilder.Services.AddHealthApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<RecordDailyStepsRequestValidator>();
        return mvcBuilder;
    }
}
