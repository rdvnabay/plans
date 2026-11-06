using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Language;

internal readonly record struct VocabularyCardId(
    Guid Value)
{
    public static VocabularyCardId New()
    {
        return new VocabularyCardId(IdGenerator.New());
    }

    public override string ToString()
    {
        return Value.ToString();
    }
}
