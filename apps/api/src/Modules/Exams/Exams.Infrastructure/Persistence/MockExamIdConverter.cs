using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence;

internal sealed class MockExamIdConverter() : ValueConverter<MockExamId, Guid>(id => id.Value, value => new MockExamId(value));
