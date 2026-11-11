using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Api.Features.Dashboard.Queries.GetDashboardSummary;
using PersonalHub.Api.Features.Export.Queries.ExportAsCsv;
using PersonalHub.Api.Features.Export.Queries.GetExportData;

namespace PersonalHub.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddPersonalHubApplication(this IServiceCollection services)
    {
        services.AddScoped<GetDashboardSummaryQueryHandler>();
        services.AddScoped<GetExportDataQueryHandler>();
        services.AddScoped<ExportAsCsvQueryHandler>();

        return services;
    }
}
