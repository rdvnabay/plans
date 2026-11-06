using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Goals;

namespace PersonalHub.Modules.Goals.Infrastructure.Persistence;

internal sealed class GoalIdConverter()
    : ValueConverter<GoalId, Guid>(
        id => id.Value,
        value => new GoalId(value));
