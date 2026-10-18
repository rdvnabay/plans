using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Health;

namespace PersonalHub.Infrastructure.Data.Configurations.Health;

internal sealed class HealthSettingsConfiguration : IEntityTypeConfiguration<HealthSettings>
{
    public void Configure(EntityTypeBuilder<HealthSettings> builder)
    {
        builder.ToTable("HealthSettings"); builder.HasKey(x => x.Id);
        builder.Property(x => x.UserId).HasMaxLength(100).IsRequired();
        builder.Property(x => x.StepGoal).HasDefaultValue(HealthSettings.DefaultStepGoal);
        builder.HasIndex(x => x.UserId).IsUnique();
    }
}
