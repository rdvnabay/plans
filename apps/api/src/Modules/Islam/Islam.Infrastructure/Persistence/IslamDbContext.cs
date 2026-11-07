using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence;

internal sealed class IslamDbContext(DbContextOptions<IslamDbContext> options) : DbContext(options)
{
    internal DbSet<IslamCategory> IslamCategories => Set<IslamCategory>();
    internal DbSet<IslamTopic> IslamTopics => Set<IslamTopic>();
    internal DbSet<IslamStudyNote> IslamStudyNotes => Set<IslamStudyNote>();
    internal DbSet<PrayerTrackingDay> PrayerTrackingDays => Set<PrayerTrackingDay>();
    internal DbSet<QuranJuzCompletion> QuranJuzCompletions => Set<QuranJuzCompletion>();
    internal DbSet<QuranReadingProgressDay> QuranReadingProgressDays => Set<QuranReadingProgressDay>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Properties<IslamCategoryId>().HaveConversion<IslamCategoryIdConverter>();
        configurationBuilder.Properties<IslamTopicId>().HaveConversion<IslamTopicIdConverter>();
        configurationBuilder.Properties<IslamStudyNoteId>().HaveConversion<IslamStudyNoteIdConverter>();
        configurationBuilder.Properties<PrayerTrackingDayId>().HaveConversion<PrayerTrackingDayIdConverter>();
        configurationBuilder.Properties<QuranJuzCompletionId>().HaveConversion<QuranJuzCompletionIdConverter>();
        configurationBuilder.Properties<QuranReadingProgressDayId>().HaveConversion<QuranReadingProgressDayIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("islam");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(IslamDbContext).Assembly);
    }
}
