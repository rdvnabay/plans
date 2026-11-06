using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence.Configurations;

internal sealed class QuranReadingProgressDayConfiguration : IEntityTypeConfiguration<QuranReadingProgressDay>
{
    public void Configure(EntityTypeBuilder<QuranReadingProgressDay> builder)
    {
        builder.ToTable("QuranReadingProgressDays", "islam");
        builder.HasKey(day => day.Id);
        builder.Property(day => day.UserId).HasMaxLength(100).IsRequired();
        builder.Property(day => day.Date).HasColumnType("date");
        builder.HasIndex(day => new { day.UserId, day.Date }).IsUnique();
    }
}
