using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Infrastructure.Persistence.Configurations;

internal sealed class CourseSettingsConfiguration : IEntityTypeConfiguration<CourseSettings>
{
    public void Configure(EntityTypeBuilder<CourseSettings> builder)
    {
        builder.ToTable("CourseSettings", "courses");
        builder.HasKey(settings => settings.Id);
        builder.Property(settings => settings.Id).ValueGeneratedNever();
        builder.Property(settings => settings.UserId).HasMaxLength(100).IsRequired();
        builder.Property(settings => settings.DayStartTime).HasColumnType("time");
        builder.HasIndex(settings => settings.UserId).IsUnique();
    }
}
