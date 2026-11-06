using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Infrastructure.Persistence;

internal sealed class BudgetEntryIdConverter() : ValueConverter<BudgetEntryId, Guid>(
    id => id.Value,
    value => new BudgetEntryId(value));
