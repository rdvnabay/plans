using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence.Configurations;

internal sealed class TechPhaseConfiguration : IEntityTypeConfiguration<TechPhase>
{
    public void Configure(EntityTypeBuilder<TechPhase> builder)
    {
        builder.ToTable("TechPhases", "tech");
        builder.Ignore(phase => phase.DomainEvents);
        builder.HasKey(phase => phase.Id);
        builder.Property(phase => phase.Id)
            .HasMaxLength(100)
            .ValueGeneratedNever();
        builder.Property(phase => phase.Title).HasMaxLength(200).IsRequired();

        builder.HasMany(phase => phase.Topics)
            .WithOne()
            .HasForeignKey(topic => topic.PhaseId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(phase => phase.Topics)
            .HasField("_topics")
            .UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
