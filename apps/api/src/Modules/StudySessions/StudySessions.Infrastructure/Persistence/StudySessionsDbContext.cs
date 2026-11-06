using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Modules.StudySessions.Infrastructure.Persistence;

public sealed class StudySessionsDbContext(DbContextOptions<StudySessionsDbContext> options) : DbContext(options)
{
    public DbSet<StudySession> StudySessions => Set<StudySession>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Properties<StudySessionId>().HaveConversion<StudySessionIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("study_sessions");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(StudySessionsDbContext).Assembly);
    }
}
