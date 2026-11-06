using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence.Configurations;

internal sealed class PrayerTrackingDayConfiguration : IEntityTypeConfiguration<PrayerTrackingDay>
{
    public void Configure(EntityTypeBuilder<PrayerTrackingDay> builder)
    {
        builder.ToTable("PrayerTrackingDays", "islam");
        builder.HasKey(day => day.Id);
        builder.Property(day => day.UserId).HasMaxLength(100).IsRequired();
        builder.Property(day => day.Date).HasColumnType("date");
        builder.HasIndex(day => new { day.UserId, day.Date }).IsUnique();
    }
}
