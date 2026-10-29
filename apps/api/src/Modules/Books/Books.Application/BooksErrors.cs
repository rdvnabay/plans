using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Books.Application;

/// <summary>
/// Books modülünün kararlı hata kodları. Kodlar API sözleşmesidir; yayınlandıktan sonra değiştirilmez.
/// Kullanıcı metni istemcide <c>code</c> + <c>params</c> ile üretilir.
/// </summary>
public static class BooksErrors
{
    public static readonly Error BookNotFound =
        new("Books.Book.NotFound", "The book was not found.", ErrorType.NotFound);

    public static readonly Error ReadingSessionNotFound =
        new("Books.Book.ReadingSessionNotFound", "The reading session was not found.", ErrorType.NotFound);

    public static readonly Error NoteContentRequired =
        new("Books.Book.NoteContentRequired", "The note content is required.", ErrorType.Validation);

    /// <remarks>Params: page, totalPages</remarks>
    public static readonly Error NotePageOutOfRange =
        new("Books.Book.NotePageOutOfRange", "The note page number cannot exceed the book's total pages.", ErrorType.Validation);

    public static readonly Error CycleRequiresCompletedBook =
        new("Books.Book.CycleRequiresCompletedBook", "A new reading cycle can only start after the book is completed.", ErrorType.Rule);
}
