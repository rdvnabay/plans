using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence.Configurations;

internal sealed class IslamTopicConfiguration : IEntityTypeConfiguration<IslamTopic>
{
    public void Configure(EntityTypeBuilder<IslamTopic> builder)
    {
        builder.ToTable("IslamTopics", "islam");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).ValueGeneratedNever();
        builder.Property(e => e.Title).HasMaxLength(200).IsRequired();
    }
}
