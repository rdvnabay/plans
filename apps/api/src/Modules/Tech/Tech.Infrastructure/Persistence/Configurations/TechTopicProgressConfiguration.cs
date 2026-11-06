using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence.Configurations;

internal sealed class TechTopicProgressConfiguration : IEntityTypeConfiguration<TechTopicProgress>
{
    public void Configure(EntityTypeBuilder<TechTopicProgress> builder)
    {
        builder.ToTable("TechTopicProgress", "tech");
        builder.HasKey(progress => progress.Id);
        builder.Property(progress => progress.UserId).HasMaxLength(100).IsRequired();
        builder.Property(progress => progress.TopicId).HasMaxLength(100).IsRequired();
        builder.HasIndex(progress => new { progress.UserId, progress.TopicId }).IsUnique();
        builder.HasOne<TechTopic>()
            .WithMany()
            .HasForeignKey(progress => progress.TopicId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
