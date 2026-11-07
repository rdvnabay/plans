using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence;

internal sealed class ExamTopicIdConverter() : ValueConverter<ExamTopicId, Guid>(id => id.Value, value => new ExamTopicId(value));
