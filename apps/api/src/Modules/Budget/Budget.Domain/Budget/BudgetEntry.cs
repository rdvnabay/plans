using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Budget.Domain.Budget;

internal sealed class BudgetEntry : AggregateRoot<BudgetEntryId>
{
    private const decimal MaxAmount = 999999999.99m;

    public string UserId { get; private set; } = string.Empty;

    public BudgetScope Scope { get; private set; }

    public BudgetEntryType Type { get; private set; }

    public decimal Amount { get; private set; }

    public string Category { get; private set; } = string.Empty;

    public string? Description { get; private set; }

    public DateOnly EntryDate { get; private set; }

    public string? MemberName { get; private set; }

    public DateTime CreatedAt { get; private set; }

    public DateTime UpdatedAt { get; private set; }

    private BudgetEntry() { }

    private BudgetEntry(BudgetEntryId id)
        : base(id) { }

    public static BudgetEntry Create(
        BudgetEntryId id,
        string userId,
        BudgetScope scope,
        BudgetEntryType type,
        decimal amount,
        string category,
        string? description,
        DateOnly entryDate,
        string? memberName,
        DateTime now
    )
    {
        if (id.Value == Guid.Empty)
        {
            throw new ArgumentException("A budget entry must have an identity.", nameof(id));
        }

        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new ArgumentException("A budget entry must belong to a user.", nameof(userId));
        }

        var entry = new BudgetEntry(id) { UserId = userId, CreatedAt = now };

        entry.UpdateDetails(scope, type, amount, category, description, entryDate, memberName, now);
        return entry;
    }

    public void UpdateDetails(
        BudgetScope scope,
        BudgetEntryType type,
        decimal amount,
        string category,
        string? description,
        DateOnly entryDate,
        string? memberName,
        DateTime now
    )
    {
        if (!Enum.IsDefined(scope))
        {
            throw new ArgumentOutOfRangeException(nameof(scope));
        }

        if (!Enum.IsDefined(type))
        {
            throw new ArgumentOutOfRangeException(nameof(type));
        }

        if (amount <= 0 || amount > MaxAmount)
        {
            throw new ArgumentOutOfRangeException(
                nameof(amount),
                "Amount must be between 0 and 999,999,999.99."
            );
        }

        if (string.IsNullOrWhiteSpace(category))
        {
            throw new ArgumentException("A budget category is required.", nameof(category));
        }

        var roundedAmount = decimal.Round(amount, 2, MidpointRounding.AwayFromZero);
        if (roundedAmount <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(amount), "Amount must be at least 0.01.");
        }

        Scope = scope;
        Type = type;
        Amount = roundedAmount;
        Category = category.Trim();
        Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        EntryDate = entryDate;
        MemberName = string.IsNullOrWhiteSpace(memberName) ? null : memberName.Trim();
        UpdatedAt = now;
    }
}
