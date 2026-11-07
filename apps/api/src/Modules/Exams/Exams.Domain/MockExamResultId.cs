using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public readonly record struct MockExamResultId(Guid Value)
{
    public static MockExamResultId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
