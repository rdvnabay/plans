using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Goals.Application.Commands.CreateGoal;
using PersonalHub.Modules.Goals.Application.Commands.DeleteGoal;
using PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;
using PersonalHub.Modules.Goals.Application.Internal;
using PersonalHub.Modules.Goals.Application.Queries.GetGoal;
using PersonalHub.Modules.Goals.Application.Queries.GetGoals;
using PersonalHub.Modules.Sports.Contracts;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.Goals.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddGoalsModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<CreateGoalCommand>, CreateGoalCommandValidator>();
        services.AddScoped<IValidator<UpdateGoalCommand>, UpdateGoalCommandValidator>();

        services.AddScoped<GoalProgressSourceReader>();

        services.AddScoped(provider => new GetGoalsQueryHandler(
            provider.GetRequiredService<IGoalRepository>(),
            provider.GetRequiredService<GoalProgressSourceReader>(),
            provider.GetRequiredService<TimeProvider>()));

        services.AddScoped(provider => new GetGoalQueryHandler(
            provider.GetRequiredService<IGoalRepository>(),
            provider.GetRequiredService<GoalProgressSourceReader>(),
            provider.GetRequiredService<TimeProvider>()));

        services.AddScoped(provider => new CreateGoalCommandHandler(
            provider.GetRequiredService<IGoalAggregateRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<GoalProgressSourceReader>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<CreateGoalCommand>>()));

        services.AddScoped(provider => new UpdateGoalCommandHandler(
            provider.GetRequiredService<IGoalAggregateRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<GoalProgressSourceReader>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<UpdateGoalCommand>>()));

        services.AddScoped(provider => new DeleteGoalCommandHandler(
            provider.GetRequiredService<IGoalAggregateRepository>(),
            provider.GetRequiredService<IUnitOfWork>()));

        return services;
    }
}
