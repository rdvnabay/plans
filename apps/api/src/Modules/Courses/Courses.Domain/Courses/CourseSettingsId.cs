using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Courses.Domain.Courses;

internal readonly record struct CourseSettingsId(Guid Value)
{
    public static CourseSettingsId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
