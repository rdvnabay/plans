using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Books;

internal readonly record struct BookId(
    Guid Value)
{
    public static BookId New()
    {
        return new BookId(IdGenerator.New());
    }

    public override string ToString()
    {
        return Value.ToString();
    }
}
