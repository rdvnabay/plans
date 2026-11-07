using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public readonly record struct ExamTopicId(Guid Value)
{
    public static ExamTopicId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
