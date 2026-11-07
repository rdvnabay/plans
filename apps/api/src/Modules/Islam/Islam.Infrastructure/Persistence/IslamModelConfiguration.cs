using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence;

public sealed class IslamModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(IslamModelConfiguration).Assembly);
    }

    public void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<IslamCategoryId>().HaveConversion<IslamCategoryIdConverter>();
        configurationBuilder.Properties<IslamTopicId>().HaveConversion<IslamTopicIdConverter>();
        configurationBuilder.Properties<IslamStudyNoteId>().HaveConversion<IslamStudyNoteIdConverter>();
        configurationBuilder.Properties<PrayerTrackingDayId>().HaveConversion<PrayerTrackingDayIdConverter>();
        configurationBuilder.Properties<QuranJuzCompletionId>().HaveConversion<QuranJuzCompletionIdConverter>();
        configurationBuilder.Properties<QuranReadingProgressDayId>().HaveConversion<QuranReadingProgressDayIdConverter>();
    }
}
