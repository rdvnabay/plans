using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Sports.Application.Commands.DeleteSportSession;
using PersonalHub.Modules.Sports.Application.Commands.PatchSportSession;
using PersonalHub.Modules.Sports.Application.Commands.RecordSportSession;
using PersonalHub.Modules.Sports.Application.Commands.UpdateSportSession;
using PersonalHub.Modules.Sports.Application.Commands.UpdateSportsPreferences;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsAnalytics;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsCalendar;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsPreferences;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsSummary;

namespace PersonalHub.Modules.Sports.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddSportsApplication(this IServiceCollection services)
    {
        services.AddScoped<GetSportsSummaryQueryHandler>();
        services.AddScoped<GetSportsPreferencesQueryHandler>();
        services.AddScoped<GetSportsAnalyticsQueryHandler>();
        services.AddScoped<GetSportsCalendarQueryHandler>();
        services.AddScoped<RecordSportSessionCommandHandler>();
        services.AddScoped<PatchSportSessionCommandHandler>();
        services.AddScoped<UpdateSportSessionCommandHandler>();
        services.AddScoped<DeleteSportSessionCommandHandler>();
        services.AddScoped<UpdateSportsPreferencesCommandHandler>();
        return services;
    }
}
