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
    public static IServiceCollection AddSportsApplication(this IServiceCollection services)
    {
        services.AddScoped(provider => new GetSportsSummaryQueryHandler(
            provider.GetRequiredService<ISportRepository>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<ISportsTimeZoneApi>()));
        services.AddScoped(provider => new GetSportsPreferencesQueryHandler(
            provider.GetRequiredService<ISportsPreferencesRepository>()));
        services.AddScoped(provider => new GetSportsAnalyticsQueryHandler(
            provider.GetRequiredService<ISportRepository>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<ISportsTimeZoneApi>()));
        services.AddScoped(provider => new GetSportsCalendarQueryHandler(
            provider.GetRequiredService<ISportRepository>(),
            provider.GetRequiredService<ISportsTimeZoneApi>(),
            provider.GetRequiredService<TimeProvider>()));

        services.AddScoped<IValidator<RecordSportSessionCommand>, RecordSportSessionCommandValidator>();
        services.AddScoped<IValidator<UpdateSportSessionCommand>, UpdateSportSessionCommandValidator>();
        services.AddScoped<IValidator<PatchSportSessionCommand>, PatchSportSessionCommandValidator>();
        services.AddScoped<IValidator<UpdateSportsPreferencesCommand>, UpdateSportsPreferencesCommandValidator>();

        services.AddCommandHandler<RecordSportSessionCommand, SportSessionDto, RecordSportSessionCommandHandler>(
            provider => new RecordSportSessionCommandHandler(
                provider.GetRequiredService<ISportRepository>(),
                provider.GetRequiredService<ISportsActivityApi>(),
                provider.GetRequiredService<IUnitOfWork>(),
                provider.GetRequiredService<TimeProvider>()));

        services.AddCommandHandler<PatchSportSessionCommand, SportSessionDto, PatchSportSessionCommandHandler>(
            provider => new PatchSportSessionCommandHandler(
                provider.GetRequiredService<ISportRepository>(),
                provider.GetRequiredService<ISportsActivityApi>(),
                provider.GetRequiredService<IUnitOfWork>(),
                provider.GetRequiredService<TimeProvider>()));

        services.AddCommandHandler<UpdateSportSessionCommand, SportSessionDto, UpdateSportSessionCommandHandler>(
            provider => new UpdateSportSessionCommandHandler(
                provider.GetRequiredService<ISportRepository>(),
                provider.GetRequiredService<ISportsActivityApi>(),
                provider.GetRequiredService<IUnitOfWork>(),
                provider.GetRequiredService<TimeProvider>()));

        services.AddCommandHandler<DeleteSportSessionCommand, DeleteSportSessionCommandHandler>(
            provider => new DeleteSportSessionCommandHandler(
                provider.GetRequiredService<ISportRepository>(),
                provider.GetRequiredService<ISportsActivityApi>(),
                provider.GetRequiredService<IUnitOfWork>()));

        services.AddCommandHandler<UpdateSportsPreferencesCommand, SportsPreferencesResponse?, UpdateSportsPreferencesCommandHandler>(
            provider => new UpdateSportsPreferencesCommandHandler(
                provider.GetRequiredService<ISportsPreferencesRepository>(),
                provider.GetRequiredService<IUnitOfWork>()));

        return services;
    }
}
