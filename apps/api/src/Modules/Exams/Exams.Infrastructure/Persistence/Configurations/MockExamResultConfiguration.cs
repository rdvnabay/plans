using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence.Configurations;

internal sealed class MockExamResultConfiguration : IEntityTypeConfiguration<MockExamResult>
{
    public void Configure(EntityTypeBuilder<MockExamResult> builder)
    {
        builder.ToTable("MockExamResults", "exams");
        builder.HasKey(result => result.Id);
        builder.Property(result => result.Id).ValueGeneratedNever();
        builder.Property(result => result.SubjectId).HasMaxLength(100).IsRequired();
        builder.Property(result => result.SubjectName).HasMaxLength(150).IsRequired();
        builder.Property(result => result.TopicId).HasMaxLength(100);
        builder.Property(result => result.TopicName).HasMaxLength(150);
        builder.Property(result => result.Notes).HasMaxLength(1000);
        builder.Property(result => result.NetScore).HasPrecision(8, 2);
        builder.Ignore(result => result.TotalCount);
    }
}
