using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Books;

internal readonly record struct BookNoteId(
    Guid Value)
{
    public static BookNoteId New()
    {
        return new BookNoteId(IdGenerator.New());
    }

    public override string ToString()
    {
        return Value.ToString();
    }
}
