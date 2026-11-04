using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Islam.Application;
using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Api.Endpoints.PrayerTracking.GetPrayerTracking;

namespace PersonalHub.Modules.Islam.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddIslamModuleApi(this IServiceCollection services)
    {
        services.AddIslamApplication();
        services.AddValidatorsFromAssemblyContaining<CreateIslamNoteRequestValidator>();
        services.AddValidatorsFromAssemblyContaining<GetPrayerTrackingRequestValidator>();
        return services;
    }
}
