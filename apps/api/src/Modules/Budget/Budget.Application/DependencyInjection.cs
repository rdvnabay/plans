using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Budget.Application.Commands.CreateEntry;
using PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;
using PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;
using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Application.Queries.GetEntries;

namespace PersonalHub.Modules.Budget.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddBudgetModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<
            IValidator<CreateBudgetEntryCommand>,
            CreateBudgetEntryCommandValidator
        >();
        services.AddScoped<
            IValidator<UpdateBudgetEntryCommand>,
            UpdateBudgetEntryCommandValidator
        >();
        services.AddScoped<IValidator<GetBudgetEntriesQuery>, GetBudgetEntriesQueryValidator>();

        services.AddCommandHandler<
            CreateBudgetEntryCommand,
            BudgetEntryDto,
            CreateBudgetEntryCommandHandler
        >();
        services.AddCommandHandler<
            UpdateBudgetEntryCommand,
            BudgetEntryDto,
            UpdateBudgetEntryCommandHandler
        >();
        services.AddCommandHandler<DeleteBudgetEntryCommand, DeleteBudgetEntryCommandHandler>();
        services.AddQueryHandler<
            GetBudgetEntriesQuery,
            IReadOnlyList<BudgetEntryDto>,
            GetBudgetEntriesQueryHandler
        >();

        return services;
    }
}
