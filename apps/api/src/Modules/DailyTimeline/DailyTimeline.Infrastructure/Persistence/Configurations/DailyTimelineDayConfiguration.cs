using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence.Configurations;

internal sealed class DailyTimelineDayConfiguration : IEntityTypeConfiguration<DailyTimelineDay>
{
    public void Configure(EntityTypeBuilder<DailyTimelineDay> entity)
    {
        entity.ToTable("DailyTimelineDays", "daily_timeline");
        entity.HasKey(day => day.Id);
        entity.Property(day => day.Id).ValueGeneratedNever();
        entity.Ignore(day => day.DomainEvents);
        entity.Property(day => day.UserId).HasMaxLength(100).IsRequired();
        entity.Property(day => day.Date).HasColumnType("date");
        entity.Property(day => day.WakeTime).HasColumnType("time");
        entity.Property(day => day.SleepTime).HasColumnType("time");
        entity.HasIndex(day => new { day.UserId, day.Date }).IsUnique();
        entity.PrimitiveCollection(day => day.HandledRecurringPlanIds)
            .HasField("_handledRecurringPlanIds")
            .UsePropertyAccessMode(PropertyAccessMode.Field);
        entity.Property(day => day.Version).IsConcurrencyToken();
        entity.Property(day => day.Note).HasMaxLength(DailyTimelineDay.MaxNoteLength);
        entity.HasMany(day => day.Activities)
            .WithOne()
            .HasForeignKey(activity => activity.DayId)
            .OnDelete(DeleteBehavior.Cascade);

        entity.Navigation(day => day.Activities)
            .UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
