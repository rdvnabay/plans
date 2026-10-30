using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence.Configurations;

internal sealed class TechPhaseConfiguration : IEntityTypeConfiguration<TechPhase>
{
    public void Configure(EntityTypeBuilder<TechPhase> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).HasMaxLength(100);
        builder.Property(e => e.Title).HasMaxLength(200).IsRequired();
        builder.HasMany(e => e.Topics)
               .WithOne()
               .HasForeignKey(t => t.PhaseId)
               .OnDelete(DeleteBehavior.Cascade);
    }
}
