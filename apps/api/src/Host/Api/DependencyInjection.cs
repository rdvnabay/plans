using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Api.Features.Dashboard.Queries.GetDashboardSummary;

namespace PersonalHub.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddPersonalHubApplication(this IServiceCollection services)
    {
        services.AddScoped<GetDashboardSummaryQueryHandler>();

        return services;
    }
}
