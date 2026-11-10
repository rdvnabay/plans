using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Courses.Domain.Courses;
using PersonalHub.Modules.Courses.Infrastructure.Persistence.Configurations;

namespace PersonalHub.Modules.Courses.Infrastructure.Persistence;

internal sealed class CoursesDbContext(DbContextOptions<CoursesDbContext> options) : DbContext(options)
{
    internal DbSet<Course> Courses => Set<Course>();
    internal DbSet<CourseSettings> CourseSettings => Set<CourseSettings>();
    internal DbSet<CourseSlot> CourseSlots => Set<CourseSlot>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Properties<CourseId>().HaveConversion<CourseIdConverter>();
        configurationBuilder.Properties<CourseSettingsId>().HaveConversion<CourseSettingsIdConverter>();
        configurationBuilder.Properties<CourseSlotId>().HaveConversion<CourseSlotIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("courses");
        modelBuilder.ApplyConfiguration(new CourseConfiguration());
        modelBuilder.ApplyConfiguration(new CourseSettingsConfiguration());
        modelBuilder.ApplyConfiguration(new CourseSlotConfiguration());
    }
}
