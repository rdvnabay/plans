using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence.Configurations;

internal sealed class TechPortfolioProjectConfiguration : IEntityTypeConfiguration<TechPortfolioProject>
{
    public void Configure(EntityTypeBuilder<TechPortfolioProject> builder)
    {
        builder.ToTable("TechPortfolioProjects", "tech");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.UserId).HasMaxLength(100).IsRequired();
        builder.Property(e => e.Title).HasMaxLength(200).IsRequired();
        builder.PrimitiveCollection(e => e.TechStack)
            .HasField("_techStack")
            .UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
