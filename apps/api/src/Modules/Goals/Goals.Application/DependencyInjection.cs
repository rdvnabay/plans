using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Goals.Application.Commands.CreateGoal;
using PersonalHub.Modules.Goals.Application.Commands.DeleteGoal;
using PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;
using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Internal;
using PersonalHub.Modules.Goals.Application.Queries.GetGoal;
using PersonalHub.Modules.Goals.Application.Queries.GetGoals;

namespace PersonalHub.Modules.Goals.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddGoalsModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<CreateGoalCommand>, CreateGoalCommandValidator>();
        services.AddScoped<IValidator<UpdateGoalCommand>, UpdateGoalCommandValidator>();

        services.AddScoped<GoalProgressSourceReader>();

        services.AddQueryHandler<GetGoalsQuery, GoalListResponse, GetGoalsQueryHandler>();
        services.AddQueryHandler<GetGoalQuery, GoalDto, GetGoalQueryHandler>();

        services.AddCommandHandler<CreateGoalCommand, GoalDto, CreateGoalCommandHandler>();
        services.AddCommandHandler<UpdateGoalCommand, GoalDto, UpdateGoalCommandHandler>();
        services.AddCommandHandler<DeleteGoalCommand, DeleteGoalCommandHandler>();

        return services;
    }
}
