using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Infrastructure.Persistence;

internal sealed class CourseSettingsIdConverter() : ValueConverter<CourseSettingsId, Guid>(
    id => id.Value,
    value => new CourseSettingsId(value));
