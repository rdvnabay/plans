using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence.Configurations;

internal sealed class TechTopicConfiguration : IEntityTypeConfiguration<TechTopic>
{
    public void Configure(EntityTypeBuilder<TechTopic> builder)
    {
        builder.ToTable("TechTopics", "tech");
        builder.HasKey(topic => topic.Id);
        builder.Property(topic => topic.Id)
            .HasMaxLength(100)
            .ValueGeneratedNever();
        builder.Property(topic => topic.Title).HasMaxLength(200).IsRequired();

        builder.HasMany(topic => topic.Resources)
            .WithOne()
            .HasForeignKey(resource => resource.TopicId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(topic => topic.Resources)
            .HasField("_resources")
            .UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
