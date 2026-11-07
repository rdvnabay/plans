using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

public sealed class DailyTimelineModelConfiguration : IModuleModelConfiguration
{
    public void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<DailyTimelineDayId>().HaveConversion<DailyTimelineDayIdConverter>();
        configurationBuilder.Properties<DailyTimelineActivityId>().HaveConversion<DailyTimelineActivityIdConverter>();
    }

    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(DailyTimelineModelConfiguration).Assembly);
    }
}
