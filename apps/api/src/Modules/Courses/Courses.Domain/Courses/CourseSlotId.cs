using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Courses.Domain.Courses;

internal readonly record struct CourseSlotId(Guid Value)
{
    public static CourseSlotId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
