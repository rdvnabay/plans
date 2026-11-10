using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Mapping;

/// <summary>Converts stable numeric use-case values into Courses domain enums.</summary>
internal static class CoursesEnumMapping
{
    internal static CourseEducationLevel ToDomainEducationLevel(int value) => value switch
    {
        (int)CourseEducationLevel.K12 => CourseEducationLevel.K12,
        (int)CourseEducationLevel.University => CourseEducationLevel.University,
        (int)CourseEducationLevel.Custom => CourseEducationLevel.Custom,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, "Unknown course education level.")
    };
}
