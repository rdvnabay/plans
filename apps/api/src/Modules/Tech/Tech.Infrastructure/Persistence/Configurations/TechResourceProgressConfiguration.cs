using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence.Configurations;

internal sealed class TechResourceProgressConfiguration : IEntityTypeConfiguration<TechResourceProgress>
{
    public void Configure(EntityTypeBuilder<TechResourceProgress> builder)
    {
        builder.ToTable("TechResourceProgress", "tech");
        builder.HasKey(progress => progress.Id);
        builder.Property(progress => progress.UserId).HasMaxLength(100).IsRequired();
        builder.HasIndex(progress => new { progress.UserId, progress.ResourceId }).IsUnique();
        builder.HasOne<TechResource>()
            .WithMany()
            .HasForeignKey(progress => progress.ResourceId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
