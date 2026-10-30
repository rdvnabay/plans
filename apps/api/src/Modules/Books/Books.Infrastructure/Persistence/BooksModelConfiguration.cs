using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Infrastructure;

namespace PersonalHub.Modules.Books.Infrastructure.Persistence;

public sealed class BooksModelConfiguration : IModuleModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(BooksModelConfiguration).Assembly);
    }
}
