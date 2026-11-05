using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Application.Commands.CreateEntry;
using PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;
using PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;
using PersonalHub.Modules.Budget.Application.Queries.GetEntries;
using PersonalHub.Modules.Budget.Domain.Abstractions;

namespace PersonalHub.Modules.Budget.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddBudgetApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<CreateBudgetEntryCommand>, CreateBudgetEntryCommandValidator>();
        services.AddScoped<IValidator<UpdateBudgetEntryCommand>, UpdateBudgetEntryCommandValidator>();
        services.AddScoped<IValidator<GetBudgetEntriesQuery>, GetBudgetEntriesQueryValidator>();

        services.AddScoped(provider => new CreateBudgetEntryCommandHandler(
            provider.GetRequiredService<IBudgetRepository>(),
            provider.GetRequiredService<IBudgetUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<CreateBudgetEntryCommand>>()));
        services.AddScoped(provider => new UpdateBudgetEntryCommandHandler(
            provider.GetRequiredService<IBudgetRepository>(),
            provider.GetRequiredService<IBudgetUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<UpdateBudgetEntryCommand>>()));
        services.AddScoped(provider => new DeleteBudgetEntryCommandHandler(
            provider.GetRequiredService<IBudgetRepository>(),
            provider.GetRequiredService<IBudgetUnitOfWork>()));
        services.AddScoped(provider => new GetBudgetEntriesQueryHandler(
            provider.GetRequiredService<IBudgetRepository>(),
            provider.GetRequiredService<IValidator<GetBudgetEntriesQuery>>()));
        return services;
    }
}
