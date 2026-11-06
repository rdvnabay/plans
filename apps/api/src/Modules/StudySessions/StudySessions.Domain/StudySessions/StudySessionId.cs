using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.StudySessions;

public readonly record struct StudySessionId(Guid Value)
{
    public static StudySessionId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
