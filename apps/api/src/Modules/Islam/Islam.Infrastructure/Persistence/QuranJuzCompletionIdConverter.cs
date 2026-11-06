using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence;

internal sealed class QuranJuzCompletionIdConverter() : ValueConverter<QuranJuzCompletionId, Guid>(
    id => id.Value,
    value => new QuranJuzCompletionId(value));
