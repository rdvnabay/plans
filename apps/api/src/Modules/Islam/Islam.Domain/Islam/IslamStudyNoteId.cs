using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Islam;

internal readonly record struct IslamStudyNoteId(Guid Value)
{
    public static IslamStudyNoteId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
