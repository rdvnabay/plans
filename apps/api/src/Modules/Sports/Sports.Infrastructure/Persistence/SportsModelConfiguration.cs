using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.Sports;

namespace PersonalHub.Modules.Sports.Infrastructure.Persistence;

public sealed class SportsModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(SportsModelConfiguration).Assembly);
    }

    public void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<SportSessionId>().HaveConversion<SportSessionIdConverter>();
        configurationBuilder.Properties<PersonalRecordId>().HaveConversion<PersonalRecordIdConverter>();
    }
}
