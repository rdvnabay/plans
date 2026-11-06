using Microsoft.EntityFrameworkCore;

namespace PersonalHub.BuildingBlocks.Infrastructure;

/// <summary>
/// Allows a module Infrastructure project to register its EF Core entity
/// configurations with the shared <c>PersonalHubDbContext</c> without
/// creating a circular project reference.
/// </summary>
public interface IModuleModelConfiguration
{
    void Configure(ModelBuilder modelBuilder);

    void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
    }
}
