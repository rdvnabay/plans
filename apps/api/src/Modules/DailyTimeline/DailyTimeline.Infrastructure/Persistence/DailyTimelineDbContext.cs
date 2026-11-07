using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

internal sealed class DailyTimelineDbContext(DbContextOptions<DailyTimelineDbContext> options) : DbContext(options)
{
    internal DbSet<DailyTimelineDay> DailyTimelineDays => Set<DailyTimelineDay>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Properties<DailyTimelineDayId>().HaveConversion<DailyTimelineDayIdConverter>();
        configurationBuilder.Properties<DailyTimelineActivityId>().HaveConversion<DailyTimelineActivityIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("daily_timeline");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(DailyTimelineDbContext).Assembly);
    }
}
