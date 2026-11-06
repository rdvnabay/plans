using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Health;

namespace PersonalHub.Modules.Health.Infrastructure.Persistence.Configurations;

internal sealed class DailyStepCountConfiguration : IEntityTypeConfiguration<DailyStepCount>
{
    public void Configure(EntityTypeBuilder<DailyStepCount> builder)
    {
        builder.ToTable("DailyStepCounts", "health");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.UserId).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Date).HasColumnType("date");
        builder.HasIndex(x => new { x.UserId, x.Date }).IsUnique();
    }
}
