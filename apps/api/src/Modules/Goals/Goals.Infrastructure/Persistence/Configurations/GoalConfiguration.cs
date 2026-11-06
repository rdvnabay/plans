using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Goals;

namespace PersonalHub.Modules.Goals.Infrastructure.Persistence.Configurations;

internal sealed class GoalConfiguration : IEntityTypeConfiguration<Goal>
{
    public void Configure(EntityTypeBuilder<Goal> builder)
    {
        builder.Ignore(goal => goal.DomainEvents);
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id)
            .ValueGeneratedNever();
        builder.ToTable("Goals", "goals");
        builder.Property(e => e.UserId).HasMaxLength(100).IsRequired();
        builder.Property(e => e.ModuleKey).HasMaxLength(50);
        builder.Property(e => e.Title).HasMaxLength(200);
    }
}
