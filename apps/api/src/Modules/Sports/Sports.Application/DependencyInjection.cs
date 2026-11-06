using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Commands.DeleteSportSession;
using PersonalHub.Modules.Sports.Application.Commands.PatchSportSession;
using PersonalHub.Modules.Sports.Application.Commands.RecordSportSession;
using PersonalHub.Modules.Sports.Application.Commands.UpdateSportSession;
using PersonalHub.Modules.Sports.Application.Commands.UpdateSportsPreferences;
using PersonalHub.Modules.Sports.Application.Contracts;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsAnalytics;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsCalendar;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsPreferences;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsSummary;
using PersonalHub.Modules.Sports.Contracts;

namespace PersonalHub.Modules.Sports.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddSportsModuleApplication(this IServiceCollection services)
    {
        services.AddQueryHandler<GetSportsSummaryQuery, SportsSummaryDto, GetSportsSummaryQueryHandler>();
        services.AddQueryHandler<GetSportsPreferencesQuery, SportsPreferencesResponse?, GetSportsPreferencesQueryHandler>();
        services.AddQueryHandler<GetSportsAnalyticsQuery, SportsAnalyticsResponse, GetSportsAnalyticsQueryHandler>();
        services.AddQueryHandler<GetSportsCalendarQuery, SportsCalendarResponse, GetSportsCalendarQueryHandler>();

        services.AddScoped<IValidator<RecordSportSessionCommand>, RecordSportSessionCommandValidator>();
        services.AddScoped<IValidator<UpdateSportSessionCommand>, UpdateSportSessionCommandValidator>();
        services.AddScoped<IValidator<PatchSportSessionCommand>, PatchSportSessionCommandValidator>();
        services.AddScoped<IValidator<UpdateSportsPreferencesCommand>, UpdateSportsPreferencesCommandValidator>();

        services.AddCommandHandler<RecordSportSessionCommand, SportSessionDto, RecordSportSessionCommandHandler>(
            provider => new RecordSportSessionCommandHandler(
                provider.GetRequiredService<ISportRepository>(),
                provider.GetRequiredService<ISportsActivityApi>(),
                provider.GetRequiredService<ISportsUnitOfWork>(),
                provider.GetRequiredService<TimeProvider>()));

        services.AddCommandHandler<PatchSportSessionCommand, SportSessionDto, PatchSportSessionCommandHandler>(
            provider => new PatchSportSessionCommandHandler(
                provider.GetRequiredService<ISportRepository>(),
                provider.GetRequiredService<ISportsActivityApi>(),
                provider.GetRequiredService<ISportsUnitOfWork>(),
                provider.GetRequiredService<TimeProvider>()));

        services.AddCommandHandler<UpdateSportSessionCommand, SportSessionDto, UpdateSportSessionCommandHandler>(
            provider => new UpdateSportSessionCommandHandler(
                provider.GetRequiredService<ISportRepository>(),
                provider.GetRequiredService<ISportsActivityApi>(),
                provider.GetRequiredService<ISportsUnitOfWork>(),
                provider.GetRequiredService<TimeProvider>()));

        services.AddCommandHandler<DeleteSportSessionCommand, DeleteSportSessionCommandHandler>(
            provider => new DeleteSportSessionCommandHandler(
                provider.GetRequiredService<ISportRepository>(),
                provider.GetRequiredService<ISportsActivityApi>(),
                provider.GetRequiredService<ISportsUnitOfWork>()));

        services.AddCommandHandler<UpdateSportsPreferencesCommand, SportsPreferencesResponse?, UpdateSportsPreferencesCommandHandler>(
            provider => new UpdateSportsPreferencesCommandHandler(
                provider.GetRequiredService<ISportsPreferencesRepository>(),
                provider.GetRequiredService<ISportsUnitOfWork>()));

        return services;
    }
}
