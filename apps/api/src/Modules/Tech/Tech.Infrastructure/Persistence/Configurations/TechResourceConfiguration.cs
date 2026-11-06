using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence.Configurations;

internal sealed class TechResourceConfiguration : IEntityTypeConfiguration<TechResource>
{
    public void Configure(EntityTypeBuilder<TechResource> builder)
    {
        builder.ToTable("TechResources", "tech");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Title).HasMaxLength(250).IsRequired();
    }
}
