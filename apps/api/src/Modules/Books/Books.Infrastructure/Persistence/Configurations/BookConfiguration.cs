using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Infrastructure.Persistence.Configurations;

internal sealed class BookConfiguration : IEntityTypeConfiguration<Book>
{
    public void Configure(EntityTypeBuilder<Book> builder)
    {
        builder.Ignore(book => book.DomainEvents);
        builder.HasKey(e => e.Id);
        builder
            .Property(e => e.Id)
            .ValueGeneratedNever();
        builder.ToTable("Books", "books");
        builder.HasMany(book => book.Notes)
            .WithOne()
            .HasForeignKey(note => note.BookId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(book => book.Notes)
            .UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.Property(e => e.UserId).HasMaxLength(100).IsRequired();
        builder.Property(e => e.Title).HasMaxLength(250).IsRequired();
        builder.Property(e => e.Author).HasMaxLength(150);
        builder.Property(e => e.ReadingCycleNumber).HasDefaultValue(1);
    }
}
