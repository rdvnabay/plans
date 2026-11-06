using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace PersonalHub.Modules.Sports.Infrastructure.Persistence.Configurations;

internal sealed class SportsUserPreferenceConfiguration : IEntityTypeConfiguration<SportsUserPreference>
{
    public void Configure(EntityTypeBuilder<SportsUserPreference> builder)
    {
        builder.ToTable("SportsPreferences", "sports");
        builder.HasKey(x => x.UserId);
        builder.Property(x => x.PreferencesJson).HasColumnType("nvarchar(max)");
    }
}
