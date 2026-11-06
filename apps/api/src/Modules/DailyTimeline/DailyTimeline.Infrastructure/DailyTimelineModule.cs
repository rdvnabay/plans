using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure;

public static class DailyTimelineModule
{
    public static Task MigrateDailyTimelineDatabaseAsync(
        this IServiceProvider services,
        CancellationToken cancellationToken = default)
    {
        var dbContext = services.GetRequiredService<DailyTimelineDbContext>();
        return dbContext.Database.MigrateAsync(cancellationToken);
    }
}
