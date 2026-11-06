using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence.Configurations;

internal sealed class DailyTimelineActivityConfiguration : IEntityTypeConfiguration<DailyTimelineActivity>
{
    public void Configure(EntityTypeBuilder<DailyTimelineActivity> entity)
    {
        entity.ToTable("DailyTimelineActivities", "daily_timeline");
        entity.HasKey(activity => activity.Id);
        // Kimliği istemci üretir; EF var olan güne eklenen yeni etkinliği "değişmiş" sanıp UPDATE etmesin.
        entity.Property(activity => activity.Id).ValueGeneratedNever();
        entity.Property(activity => activity.Title).HasMaxLength(120).IsRequired();
        entity.Property(activity => activity.Type).HasConversion<string>().HasMaxLength(20);
        entity.Property(activity => activity.Start).HasColumnType("time");
        entity.Property(activity => activity.End).HasColumnType("time");
        entity.Property(activity => activity.Note).HasMaxLength(180);
        entity.Property(activity => activity.LinkedBookTitle).HasMaxLength(250);
        entity.Property(activity => activity.SourceRecordId).HasMaxLength(150);
        entity.Property(activity => activity.SourceModuleKey).HasMaxLength(50);
        entity.Property(activity => activity.SourceLabel).HasMaxLength(250);
        entity.Property(activity => activity.ExamType).HasMaxLength(20);
        entity.Property(activity => activity.Category).HasMaxLength(60);
        entity.Property(activity => activity.TargetUnit).HasConversion<string>().HasMaxLength(20);
        entity.Property(activity => activity.Status).HasConversion<string>().HasMaxLength(20);
        entity.HasIndex(activity => activity.RecurringPlanId);
        entity.Ignore(activity => activity.Content);
    }
}
