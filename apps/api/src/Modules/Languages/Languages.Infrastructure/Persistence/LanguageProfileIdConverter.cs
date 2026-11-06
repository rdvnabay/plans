using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Infrastructure.Persistence;

internal sealed class LanguageProfileIdConverter()
    : ValueConverter<LanguageProfileId, Guid>(
        id => id.Value,
        value => new LanguageProfileId(value));
