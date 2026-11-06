using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Infrastructure.Persistence.Configurations;

internal sealed class BookNoteConfiguration : IEntityTypeConfiguration<BookNote>
{
    public void Configure(EntityTypeBuilder<BookNote> builder)
    {
        builder.HasKey(e => e.Id);
        builder
            .Property(e => e.Id)
            .ValueGeneratedNever();
        builder.ToTable("BookNotes", "books");
        builder.Property(e => e.Content).IsRequired();
    }
}
