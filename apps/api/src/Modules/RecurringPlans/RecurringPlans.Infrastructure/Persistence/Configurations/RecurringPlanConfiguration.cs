using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence.Configurations;

internal sealed class RecurringPlanConfiguration : IEntityTypeConfiguration<RecurringPlan>
{
    public void Configure(EntityTypeBuilder<RecurringPlan> entity)
    {
        entity.ToTable("RecurringPlans", "recurring_plans");
        entity.HasKey(plan => plan.Id);
        entity.Property(plan => plan.Id).ValueGeneratedNever();
        entity.Property(plan => plan.UserId).HasMaxLength(100).IsRequired();
        entity.Property(plan => plan.Title).HasMaxLength(120).IsRequired();
        entity.Property(plan => plan.Type).HasConversion<string>().HasMaxLength(20);
        entity.Property(plan => plan.Start).HasColumnType("time");
        entity.Property(plan => plan.End).HasColumnType("time");
        entity.Property(plan => plan.Note).HasMaxLength(180);
        entity.Property(plan => plan.LinkedBookTitle).HasMaxLength(250);
        entity.Property(plan => plan.SourceRecordId).HasMaxLength(150);
        entity.Property(plan => plan.SourceModuleKey).HasMaxLength(50);
        entity.Property(plan => plan.SourceLabel).HasMaxLength(250);
        entity.Property(plan => plan.ExamType).HasMaxLength(20);
        entity.Property(plan => plan.Category).HasMaxLength(60);
        entity.Property(plan => plan.TargetUnit).HasConversion<string>().HasMaxLength(20);
        entity.Property(plan => plan.StartDate).HasColumnType("date");
        entity.Property(plan => plan.EndDate).HasColumnType("date");
        entity.Ignore(plan => plan.Content);
        entity.Ignore(plan => plan.Weekdays);
        entity.HasIndex(plan => new { plan.UserId, plan.StartDate, plan.EndDate });
    }
}
