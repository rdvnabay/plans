using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

internal sealed class DailyTimelineDbContext(DbContextOptions<DailyTimelineDbContext> options) : DbContext(options)
{
    internal DbSet<DailyTimelineDay> DailyTimelineDays => Set<DailyTimelineDay>();
    internal DbSet<DailyTimelineActivity> DailyTimelineActivities => Set<DailyTimelineActivity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(DailyTimelineDbContext).Assembly);
    }
}
