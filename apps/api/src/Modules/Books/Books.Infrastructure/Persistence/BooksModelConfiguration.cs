using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Infrastructure.Persistence;

public sealed class BooksModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(BooksModelConfiguration).Assembly);
    }

    public void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder
            .Properties<BookId>()
            .HaveConversion<BookIdConverter>();

        configurationBuilder
            .Properties<BookNoteId>()
            .HaveConversion<BookNoteIdConverter>();
    }
}
