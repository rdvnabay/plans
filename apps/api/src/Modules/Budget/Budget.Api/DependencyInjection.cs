using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Budget.Api.Endpoints.CreateBudgetEntry;
using PersonalHub.Modules.Budget.Api.Endpoints.GetBudgetEntries;
using PersonalHub.Modules.Budget.Api.Endpoints.UpdateBudgetEntry;
using PersonalHub.Modules.Budget.Application;

namespace PersonalHub.Modules.Budget.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddBudgetModuleApi(this IServiceCollection services)
    {
        services.AddBudgetApplication();
        services.AddValidatorsFromAssemblyContaining<CreateBudgetEntryRequestValidator>();
        services.AddValidatorsFromAssemblyContaining<UpdateBudgetEntryRequestValidator>();
        services.AddValidatorsFromAssemblyContaining<GetBudgetEntriesRequestValidator>();
        return services;
    }
}
