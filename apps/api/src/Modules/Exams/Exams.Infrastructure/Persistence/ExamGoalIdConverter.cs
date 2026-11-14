using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence;

internal sealed class ExamGoalIdConverter() : ValueConverter<ExamGoalId, Guid>(id => id.Value, value => new ExamGoalId(value));
