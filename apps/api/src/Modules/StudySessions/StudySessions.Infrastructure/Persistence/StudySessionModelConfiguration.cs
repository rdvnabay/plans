using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Modules.StudySessions.Infrastructure.Persistence;

public sealed class StudySessionModelConfiguration : IModuleModelConfiguration
{
    public void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<StudySessionId>().HaveConversion<StudySessionIdConverter>();
    }

    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(StudySessionModelConfiguration).Assembly);
    }
}
