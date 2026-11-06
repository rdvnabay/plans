using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.BuildingBlocks.Application.Time;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Users.Infrastructure.Persistence.Configurations;

internal sealed class UserPreferencesConfiguration : IEntityTypeConfiguration<UserPreferences>
{
    public void Configure(EntityTypeBuilder<UserPreferences> builder)
    {
        builder.ToTable("UserPreferences", "users");
        builder.HasKey(x => x.UserId);

        builder.Property(x => x.TimeZoneId)
            .HasMaxLength(100)
            .HasDefaultValue(PersonalHubTime.DefaultTimeZoneId);

        builder.Property(x => x.ExamType)
            .HasMaxLength(10)
            .HasDefaultValue(ExamTypeKeys.Tyt);

        builder.Property(x => x.ExamTargetNet)
            .HasPrecision(6, 2);

        builder.Property(x => x.EnabledModuleKeysJson)
            .HasColumnType("nvarchar(max)");

        builder.Property(x => x.RowVersion)
            .IsRowVersion();
    }
}
