using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence.Configurations;

internal sealed class ExamTopicConfiguration : IEntityTypeConfiguration<ExamTopic>
{
    public void Configure(EntityTypeBuilder<ExamTopic> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).HasMaxLength(100);
        builder.Property(e => e.Name).HasMaxLength(200).IsRequired();
        builder.Property(e => e.OwnerUserId).HasMaxLength(100);
        builder.HasIndex(e => e.OwnerUserId);
        builder.Ignore(e => e.IsPersonal);
    }
}
