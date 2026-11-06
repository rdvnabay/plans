using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Modules.StudySessions.Infrastructure.Persistence;

internal sealed class StudySessionIdConverter() : ValueConverter<StudySessionId, Guid>(
    id => id.Value,
    value => new StudySessionId(value));
