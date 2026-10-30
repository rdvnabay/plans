using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;

namespace PersonalHub.Modules.Sports.Infrastructure.Persistence;

public sealed class SportsModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(SportsModelConfiguration).Assembly);
    }
}
