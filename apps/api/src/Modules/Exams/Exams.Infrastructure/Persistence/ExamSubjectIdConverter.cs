using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence;

internal sealed class ExamSubjectIdConverter() : ValueConverter<ExamSubjectId, Guid>(id => id.Value, value => new ExamSubjectId(value));
