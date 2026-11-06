using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Health.Application.Commands.DeleteDailySteps;
using PersonalHub.Modules.Health.Application.Commands.DeleteWeight;
using PersonalHub.Modules.Health.Application.Commands.RecordDailySteps;
using PersonalHub.Modules.Health.Application.Commands.RecordWeight;
using PersonalHub.Modules.Health.Application.Commands.UpdateStepGoal;
using PersonalHub.Modules.Health.Application.Contracts;
using PersonalHub.Modules.Health.Application.Queries.GetHealthSummary;

namespace PersonalHub.Modules.Health.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddHealthModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<RecordWeightCommand>, RecordWeightCommandValidator>();
        services.AddScoped<IValidator<RecordDailyStepsCommand>, RecordDailyStepsCommandValidator>();

        services.AddQueryHandler<GetHealthSummaryQuery, HealthSummaryDto, GetHealthSummaryQueryHandler>();
        services.AddCommandHandler<UpdateStepGoalCommand, int, UpdateStepGoalCommandHandler>();
        services.AddCommandHandler<RecordDailyStepsCommand, RecordDailyStepsCommandHandler>();
        services.AddCommandHandler<RecordWeightCommand, RecordedWeightDto, RecordWeightCommandHandler>();
        services.AddCommandHandler<DeleteWeightCommand, DeleteWeightCommandHandler>();
        services.AddCommandHandler<DeleteDailyStepsCommand, DeleteDailyStepsCommandHandler>();
        return services;
    }
}
