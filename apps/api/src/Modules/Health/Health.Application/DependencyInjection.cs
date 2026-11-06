using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Health.Application.Commands.DeleteDailySteps;
using PersonalHub.Modules.Health.Application.Commands.DeleteWeight;
using PersonalHub.Modules.Health.Application.Commands.RecordDailySteps;
using PersonalHub.Modules.Health.Application.Commands.RecordWeight;
using PersonalHub.Modules.Health.Application.Commands.UpdateStepGoal;
using PersonalHub.Modules.Health.Application.Queries.GetHealthSummary;

namespace PersonalHub.Modules.Health.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddHealthModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<RecordWeightCommand>, RecordWeightCommandValidator>();
        services.AddScoped<IValidator<RecordDailyStepsCommand>, RecordDailyStepsCommandValidator>();

        services.AddScoped<GetHealthSummaryQueryHandler>();
        services.AddScoped<UpdateStepGoalCommandHandler>();
        services.AddScoped<RecordDailyStepsCommandHandler>();
        services.AddScoped<RecordWeightCommandHandler>();
        services.AddScoped<DeleteWeightCommandHandler>();
        services.AddScoped<DeleteDailyStepsCommandHandler>();
        return services;
    }
}
