using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Infrastructure.Persistence.Configurations;

internal sealed class CourseSlotConfiguration : IEntityTypeConfiguration<CourseSlot>
{
    public void Configure(EntityTypeBuilder<CourseSlot> builder)
    {
        builder.ToTable("CourseSlots", "courses");
        builder.HasKey(slot => slot.Id);
        builder.Property(slot => slot.Id).ValueGeneratedNever();
        builder.Property(slot => slot.UserId).HasMaxLength(100).IsRequired();
        builder.Property(slot => slot.StartTime).HasColumnType("time");
        builder.Property(slot => slot.EndTime).HasColumnType("time");
        builder.HasIndex(slot => new { slot.UserId, slot.DayOfWeek, slot.PeriodIndex }).IsUnique();
    }
}
