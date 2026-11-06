using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Infrastructure.Persistence;

internal sealed class LanguagesDbContext(DbContextOptions<LanguagesDbContext> options) : DbContext(options)
{
    internal DbSet<LanguageProfile> LanguageProfiles => Set<LanguageProfile>();
    internal DbSet<VocabularyCard> VocabularyCards => Set<VocabularyCard>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);

        configurationBuilder
            .Properties<LanguageProfileId>()
            .HaveConversion<LanguageProfileIdConverter>();

        configurationBuilder
            .Properties<VocabularyCardId>()
            .HaveConversion<VocabularyCardIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("languages");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(LanguagesDbContext).Assembly);
    }
}
