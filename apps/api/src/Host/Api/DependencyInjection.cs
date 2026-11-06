using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Api.Features.Dashboard.Queries.GetDashboardSummary;
using PersonalHub.Api.Features.Export.Queries.ExportAsCsv;
using PersonalHub.Api.Features.Export.Queries.GetExportData;
using PersonalHub.Infrastructure.Time;

namespace PersonalHub.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddPersonalHubApplication(this IServiceCollection services)
    {
        services.AddScoped<UserClock>();
        services.AddScoped<GetDashboardSummaryQueryHandler>();
        services.AddScoped<GetExportDataQueryHandler>();
        services.AddScoped<ExportAsCsvQueryHandler>();

        return services;
    }
}
