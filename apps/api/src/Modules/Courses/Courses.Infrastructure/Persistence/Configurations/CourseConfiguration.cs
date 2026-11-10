using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Infrastructure.Persistence.Configurations;

internal sealed class CourseConfiguration : IEntityTypeConfiguration<Course>
{
    public void Configure(EntityTypeBuilder<Course> builder)
    {
        builder.ToTable("Courses", "courses");
        builder.HasKey(course => course.Id);
        builder.Property(course => course.Id).ValueGeneratedNever();
        builder.Property(course => course.UserId).HasMaxLength(100).IsRequired();
        builder.Property(course => course.Name).HasMaxLength(100).IsRequired();
        builder.Property(course => course.Teacher).HasMaxLength(100);
        builder.Property(course => course.Room).HasMaxLength(60);
        builder.Property(course => course.Color).HasMaxLength(32).IsRequired();
        builder.HasIndex(course => new { course.UserId, course.Name });
    }
}
