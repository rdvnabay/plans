using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Courses.Domain.Courses;

internal readonly record struct CourseId(Guid Value)
{
    public static CourseId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
