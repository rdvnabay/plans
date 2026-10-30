using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence;

public sealed class TechModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(TechModelConfiguration).Assembly);
    }
}
