using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence;

internal sealed class MockExamResultIdConverter() : ValueConverter<MockExamResultId, Guid>(id => id.Value, value => new MockExamResultId(value));
