using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Health;

namespace PersonalHub.Modules.Health.Infrastructure.Persistence.Configurations;

internal sealed class WeightMeasurementConfiguration : IEntityTypeConfiguration<WeightMeasurement>
{
    public void Configure(EntityTypeBuilder<WeightMeasurement> builder)
    {
        builder.ToTable("WeightMeasurements", "health");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever();
        builder.Property(x => x.UserId).HasMaxLength(100).IsRequired();
        builder.Property(x => x.WeightKg).HasPrecision(5, 2);
        builder.Property(x => x.Note).HasMaxLength(240);
        builder.HasIndex(x => new { x.UserId, x.MeasuredAt });
    }
}
