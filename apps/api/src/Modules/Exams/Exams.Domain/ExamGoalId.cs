using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public readonly record struct ExamGoalId(Guid Value)
{
    public static ExamGoalId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
