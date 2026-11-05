using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Application.Mapping;

/// <summary>Command içindeki sayısal durum değerini Domain enum'una çevirir.</summary>
internal static class BookStatusMapping
{
    public static BookStatus ToDomain(int status) => status switch
    {
        (int)BookStatus.Planned => BookStatus.Planned,
        (int)BookStatus.Reading => BookStatus.Reading,
        (int)BookStatus.Done => BookStatus.Done,
        (int)BookStatus.Paused => BookStatus.Paused,
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, "Unknown book status.")
    };
}
