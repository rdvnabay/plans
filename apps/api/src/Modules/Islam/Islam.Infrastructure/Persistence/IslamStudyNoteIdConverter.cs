using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence;

internal sealed class IslamStudyNoteIdConverter() : ValueConverter<IslamStudyNoteId, Guid>(
    id => id.Value,
    value => new IslamStudyNoteId(value));
