using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;

public sealed class RecurringPlanModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(RecurringPlanModelConfiguration).Assembly);
    }
}
