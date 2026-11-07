using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence;

internal sealed class IslamCategoryIdConverter() : ValueConverter<IslamCategoryId, Guid>(
    id => id.Value,
    value => new IslamCategoryId(value));
