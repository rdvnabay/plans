using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence;

internal sealed class QuranReadingProgressDayIdConverter() : ValueConverter<QuranReadingProgressDayId, Guid>(
    id => id.Value,
    value => new QuranReadingProgressDayId(value));
