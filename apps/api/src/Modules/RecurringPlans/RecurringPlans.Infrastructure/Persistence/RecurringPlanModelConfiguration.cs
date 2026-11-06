using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;

public sealed class RecurringPlanModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(RecurringPlanModelConfiguration).Assembly);
    }

    public void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<RecurringPlanId>().HaveConversion<RecurringPlanIdConverter>();
    }
}
