using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Infrastructure.Persistence;

internal sealed class CourseIdConverter() : ValueConverter<CourseId, Guid>(
    id => id.Value,
    value => new CourseId(value));
