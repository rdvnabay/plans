using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Infrastructure.Data.Configurations.Islam;

internal sealed class IslamTopicConfiguration : IEntityTypeConfiguration<IslamTopic>
{
    public void Configure(EntityTypeBuilder<IslamTopic> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).HasMaxLength(100);
        builder.Property(e => e.Title).HasMaxLength(200).IsRequired();
    }
}
