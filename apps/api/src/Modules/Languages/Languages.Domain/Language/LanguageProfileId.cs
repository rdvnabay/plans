using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Language;

internal readonly record struct LanguageProfileId(
    Guid Value)
{
    public static LanguageProfileId New()
    {
        return new LanguageProfileId(IdGenerator.New());
    }

    public override string ToString()
    {
        return Value.ToString();
    }
}
