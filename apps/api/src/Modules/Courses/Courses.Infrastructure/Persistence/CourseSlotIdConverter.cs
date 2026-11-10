using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Infrastructure.Persistence;

internal sealed class CourseSlotIdConverter() : ValueConverter<CourseSlotId, Guid>(
    id => id.Value,
    value => new CourseSlotId(value));
