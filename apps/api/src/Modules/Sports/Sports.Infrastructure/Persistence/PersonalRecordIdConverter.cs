using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Sports;

namespace PersonalHub.Modules.Sports.Infrastructure.Persistence;

internal sealed class PersonalRecordIdConverter() : ValueConverter<PersonalRecordId, Guid>(
    id => id.Value,
    value => new PersonalRecordId(value));
