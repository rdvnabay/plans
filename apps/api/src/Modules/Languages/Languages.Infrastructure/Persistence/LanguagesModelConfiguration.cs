using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;

namespace PersonalHub.Modules.Languages.Infrastructure.Persistence;

public sealed class LanguagesModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(LanguagesModelConfiguration).Assembly);
    }
}
