using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Budget.Api.Contracts;
using PersonalHub.Modules.Budget.Api.Controllers;
using PersonalHub.Modules.Budget.Application;

namespace PersonalHub.Modules.Budget.Api;

public static class BudgetApiModule
{
    public static IMvcBuilder AddBudgetModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(BudgetController).Assembly);
        var services = mvcBuilder.Services;
        services.AddValidatorsFromAssemblyContaining<BudgetEntryRequestValidator>();
        services.AddBudgetApplication();
        return mvcBuilder;
    }
}
