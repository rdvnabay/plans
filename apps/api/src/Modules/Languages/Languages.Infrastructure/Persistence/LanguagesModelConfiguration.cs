using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Infrastructure.Persistence;

public sealed class LanguagesModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(LanguagesModelConfiguration).Assembly);
    }

    public void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder
            .Properties<LanguageProfileId>()
            .HaveConversion<LanguageProfileIdConverter>();

        configurationBuilder
            .Properties<VocabularyCardId>()
            .HaveConversion<VocabularyCardIdConverter>();
    }
}
