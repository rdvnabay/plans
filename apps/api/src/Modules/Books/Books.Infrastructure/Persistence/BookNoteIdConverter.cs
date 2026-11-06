using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Infrastructure.Persistence;

internal sealed class BookNoteIdConverter()
    : ValueConverter<BookNoteId, Guid>(
        id => id.Value,
        value => new BookNoteId(value));
