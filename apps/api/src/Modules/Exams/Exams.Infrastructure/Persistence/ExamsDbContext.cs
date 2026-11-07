using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence;

internal sealed class ExamsDbContext(DbContextOptions<ExamsDbContext> options) : DbContext(options)
{
    internal DbSet<ExamSubject> ExamSubjects => Set<ExamSubject>();
    internal DbSet<ExamTopic> ExamTopics => Set<ExamTopic>();
    internal DbSet<MockExam> MockExams => Set<MockExam>();
    internal DbSet<MockExamResult> MockExamResults => Set<MockExamResult>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Properties<ExamSubjectId>().HaveConversion<ExamSubjectIdConverter>();
        configurationBuilder.Properties<ExamTopicId>().HaveConversion<ExamTopicIdConverter>();
        configurationBuilder.Properties<MockExamId>().HaveConversion<MockExamIdConverter>();
        configurationBuilder.Properties<MockExamResultId>().HaveConversion<MockExamResultIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("exams");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ExamsDbContext).Assembly);
    }
}
