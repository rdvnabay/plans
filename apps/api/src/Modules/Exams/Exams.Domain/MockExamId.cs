using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public readonly record struct MockExamId(Guid Value)
{
    public static MockExamId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
