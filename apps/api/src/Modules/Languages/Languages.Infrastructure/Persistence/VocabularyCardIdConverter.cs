using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Infrastructure.Persistence;

internal sealed class VocabularyCardIdConverter()
    : ValueConverter<VocabularyCardId, Guid>(
        id => id.Value,
        value => new VocabularyCardId(value));
