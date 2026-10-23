using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Budget.Application.Commands.CreateEntry;
using PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;
using PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;
using PersonalHub.Modules.Budget.Application.Queries.GetEntries;

namespace PersonalHub.Modules.Budget.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddBudgetApplication(this IServiceCollection services)
    {
        services.AddScoped<IBudgetApplicationService, BudgetApplicationService>();
        services.AddScoped<CreateBudgetEntryCommandHandler>();
        services.AddScoped<UpdateBudgetEntryCommandHandler>();
        services.AddScoped<DeleteBudgetEntryCommandHandler>();
        services.AddScoped<GetBudgetEntriesQueryHandler>();
        return services;
    }
}
