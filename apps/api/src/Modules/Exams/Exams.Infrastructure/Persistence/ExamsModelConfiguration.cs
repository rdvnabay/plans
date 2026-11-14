using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence;

public sealed class ExamsModelConfiguration : IModuleModelConfiguration
{
    public void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<ExamSubjectId>().HaveConversion<ExamSubjectIdConverter>();
        configurationBuilder.Properties<ExamTopicId>().HaveConversion<ExamTopicIdConverter>();
        configurationBuilder.Properties<MockExamId>().HaveConversion<MockExamIdConverter>();
        configurationBuilder.Properties<MockExamResultId>().HaveConversion<MockExamResultIdConverter>();
        configurationBuilder.Properties<ExamGoalId>().HaveConversion<ExamGoalIdConverter>();
    }

    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ExamsModelConfiguration).Assembly);
    }
}
