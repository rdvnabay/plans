using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Infrastructure.Persistence;

internal sealed class BookIdConverter()
    : ValueConverter<BookId, Guid>(
        id => id.Value,
        value => new BookId(value));
