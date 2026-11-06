using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Infrastructure.Persistence;

internal sealed class BooksDbContext(DbContextOptions<BooksDbContext> options) : DbContext(options)
{
    internal DbSet<Book> Books => Set<Book>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);

        configurationBuilder
            .Properties<BookId>()
            .HaveConversion<BookIdConverter>();

        configurationBuilder
            .Properties<BookNoteId>()
            .HaveConversion<BookNoteIdConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("books");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(BooksDbContext).Assembly);
    }
}
