using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence.Configurations;

internal sealed class ExamGoalConfiguration : IEntityTypeConfiguration<ExamGoal>
{
    public void Configure(EntityTypeBuilder<ExamGoal> builder)
    {
        builder.Ignore(goal => goal.DomainEvents);
        builder.ToTable("ExamGoals", "exams");
        builder.HasKey(goal => goal.Id);
        builder.Property(goal => goal.Id).ValueGeneratedNever();
        builder.Property(goal => goal.UserId).HasMaxLength(100).IsRequired();
        builder.Property(goal => goal.ExamType).HasConversion<string>().HasMaxLength(20);
        builder.Property(goal => goal.Period).HasConversion<string>().HasMaxLength(20);
        builder.Property(goal => goal.Metric).HasConversion<string>().HasMaxLength(30);
        builder.Property(goal => goal.Scope).HasConversion<string>().HasMaxLength(20);
        builder.Property(goal => goal.TargetValue).HasPrecision(10, 2);
        builder.Property(goal => goal.CreatedAt).HasConversion(
            value => value,
            value => DateTime.SpecifyKind(value, DateTimeKind.Utc));
        builder.Property(goal => goal.UpdatedAt).HasConversion(
            value => value,
            value => DateTime.SpecifyKind(value, DateTimeKind.Utc));
        builder.HasIndex(goal => new { goal.UserId, goal.ExamType });
        builder.HasIndex(goal => new
        {
            goal.UserId,
            goal.ExamType,
            goal.Period,
            goal.Metric,
            goal.Scope,
            goal.SubjectId,
            goal.TopicId
        }).IsUnique().HasFilter(null);
    }
}
