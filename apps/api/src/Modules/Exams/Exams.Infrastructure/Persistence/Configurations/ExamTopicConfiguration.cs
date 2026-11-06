using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence.Configurations;

internal sealed class ExamTopicConfiguration : IEntityTypeConfiguration<ExamTopic>
{
    public void Configure(EntityTypeBuilder<ExamTopic> builder)
    {
        builder.ToTable("ExamTopics", "exams");
        builder.HasKey(topic => topic.Id);
        builder.Property(topic => topic.Id)
            .HasMaxLength(100)
            .ValueGeneratedNever();
        builder.Property(topic => topic.Name).HasMaxLength(200).IsRequired();
        builder.Property(topic => topic.OwnerUserId).HasMaxLength(100);
        builder.HasIndex(topic => topic.OwnerUserId);
        builder.Ignore(topic => topic.IsPersonal);
    }
}
