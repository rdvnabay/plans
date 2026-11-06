using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence.Configurations;

internal sealed class MockExamConfiguration : IEntityTypeConfiguration<MockExam>
{
    public void Configure(EntityTypeBuilder<MockExam> builder)
    {
        builder.Ignore(exam => exam.DomainEvents);
        builder.ToTable("MockExams", "exams");
        builder.HasKey(exam => exam.Id);
        builder.Property(exam => exam.Id).ValueGeneratedNever();
        builder.Property(exam => exam.UserId).HasMaxLength(100).IsRequired();
        builder.Property(exam => exam.ExamType).HasConversion<string>().HasMaxLength(20);
        builder.Property(exam => exam.Scope).HasConversion<string>().HasMaxLength(20);
        builder.Property(exam => exam.Title).HasMaxLength(160).IsRequired();
        builder.Property(exam => exam.Notes).HasMaxLength(2000);
        builder.Property(exam => exam.StudyNotes).HasMaxLength(2000);
        builder.Property(exam => exam.ReviewTopics).HasMaxLength(2000);
        builder.HasIndex(exam => new { exam.UserId, exam.ExamType, exam.TakenAt });
        builder.HasMany(exam => exam.Results)
            .WithOne()
            .HasForeignKey(result => result.MockExamId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(exam => exam.Results)
            .HasField("_results")
            .UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
