using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Sports;

namespace PersonalHub.Modules.Sports.Infrastructure.Persistence;

internal sealed class SportsDbContext(DbContextOptions<SportsDbContext> options) : DbContext(options)
{
    internal DbSet<SportSession> SportSessions => Set<SportSession>();
    internal DbSet<PersonalRecord> PersonalRecords => Set<PersonalRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("sports");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(SportsDbContext).Assembly);
    }
}
