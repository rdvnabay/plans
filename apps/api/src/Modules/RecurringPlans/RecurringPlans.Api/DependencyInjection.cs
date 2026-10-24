using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.RecurringPlans.Api.Validation;
using PersonalHub.Modules.RecurringPlans.Application;

namespace PersonalHub.Modules.RecurringPlans.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddRecurringPlansModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(RecurringPlansController).Assembly);
        mvcBuilder.Services.AddRecurringPlansModule();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<CreateRecurringPlanRequestValidator>();
        return mvcBuilder;
    }
}
