using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Infrastructure.Data.Configurations.Tech;

internal sealed class TechResourceConfiguration : IEntityTypeConfiguration<TechResource>
{
    public void Configure(EntityTypeBuilder<TechResource> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Title).HasMaxLength(250).IsRequired();
    }
}
