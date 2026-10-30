using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence.Configurations;

internal sealed class TechTopicConfiguration : IEntityTypeConfiguration<TechTopic>
{
    public void Configure(EntityTypeBuilder<TechTopic> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).HasMaxLength(100);
        builder.Property(e => e.Title).HasMaxLength(200).IsRequired();
        builder.HasMany(e => e.Resources)
               .WithOne()
               .HasForeignKey(r => r.TopicId)
               .OnDelete(DeleteBehavior.Cascade);
    }
}
