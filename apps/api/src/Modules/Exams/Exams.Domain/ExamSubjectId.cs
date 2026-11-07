using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public readonly record struct ExamSubjectId(Guid Value)
{
    public static ExamSubjectId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
