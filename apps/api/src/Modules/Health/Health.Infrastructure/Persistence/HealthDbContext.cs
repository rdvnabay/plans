using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Health;

namespace PersonalHub.Modules.Health.Infrastructure.Persistence;

internal sealed class HealthDbContext(DbContextOptions<HealthDbContext> options) : DbContext(options)
{
    internal DbSet<DailyStepCount> DailyStepCounts => Set<DailyStepCount>();
    internal DbSet<WeightMeasurement> WeightMeasurements => Set<WeightMeasurement>();
    internal DbSet<HealthSettings> HealthSettings => Set<HealthSettings>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Properties<DailyStepCountId>().HaveConversion<DailyStepCountIdConverter>();
        configurationBuilder.Properties<HealthSettingsId>().HaveConversion<HealthSettingsIdConverter>();
        configurationBuilder.Properties<WeightMeasurementId>().HaveConversion<WeightMeasurementIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("health");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(HealthDbContext).Assembly);
    }
}
