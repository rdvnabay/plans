using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Commands.UpdateExamPreparation;
using PersonalHub.Modules.Users.Application.Commands.UpdateModulePreferences;
using PersonalHub.Modules.Users.Application.Commands.UpdateTimeZone;
using PersonalHub.Modules.Users.Application.Contracts;
using PersonalHub.Modules.Users.Application.Queries.GetExamPreparation;
using PersonalHub.Modules.Users.Application.Queries.GetModulePreferences;
using PersonalHub.Modules.Users.Application.Queries.GetTimeZone;

namespace PersonalHub.Modules.Users.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddUsersModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<UpdateExamPreparationPreferencesCommand>, UpdateExamPreparationPreferencesCommandValidator>();
        services.AddScoped<IValidator<UpdateUserTimeZoneCommand>, UpdateUserTimeZoneCommandValidator>();

        services.AddQueryHandler<GetModulePreferencesQuery, ModulePreferencesResponse, GetModulePreferencesQueryHandler>();
        services.AddQueryHandler<GetUserTimeZoneQuery, UserPreferencesResponse, GetUserTimeZoneQueryHandler>();
        services.AddQueryHandler<GetExamPreparationPreferencesQuery, ExamPreparationPreferencesResponse?, GetExamPreparationPreferencesQueryHandler>();

        services.AddCommandHandler<UpdateModulePreferencesCommand, IReadOnlyList<ModulePreference>?, UpdateModulePreferencesCommandHandler>();
        services.AddCommandHandler<UpdateUserTimeZoneCommand, UserPreferencesResponse?, UpdateUserTimeZoneCommandHandler>();
        services.AddCommandHandler<UpdateExamPreparationPreferencesCommand, ExamPreparationPreferencesResponse?, UpdateExamPreparationPreferencesCommandHandler>();

        return services;
    }
}
