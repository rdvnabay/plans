using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Sports;

namespace PersonalHub.Modules.Sports.Infrastructure.Persistence;

internal sealed class SportsDbContext(DbContextOptions<SportsDbContext> options) : DbContext(options)
{
    internal DbSet<SportSession> SportSessions => Set<SportSession>();
    internal DbSet<PersonalRecord> PersonalRecords => Set<PersonalRecord>();
    internal DbSet<SportsUserPreference> Preferences => Set<SportsUserPreference>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Properties<SportSessionId>().HaveConversion<SportSessionIdConverter>();
        configurationBuilder.Properties<PersonalRecordId>().HaveConversion<PersonalRecordIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("sports");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(SportsDbContext).Assembly);
    }
}
