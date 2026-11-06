using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence.Configurations;

internal sealed class ExamSubjectConfiguration : IEntityTypeConfiguration<ExamSubject>
{
    public void Configure(EntityTypeBuilder<ExamSubject> builder)
    {
        builder.ToTable("ExamSubjects", "exams");
        builder.Ignore(subject => subject.DomainEvents);
        builder.HasKey(subject => subject.Id);
        builder.Property(subject => subject.Id)
            .HasMaxLength(100)
            .ValueGeneratedNever();
        builder.Property(subject => subject.Name).HasMaxLength(150).IsRequired();

        builder.HasMany(subject => subject.Topics)
            .WithOne()
            .HasForeignKey("ExamSubjectId")
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(subject => subject.Topics)
            .HasField("_topics")
            .UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
