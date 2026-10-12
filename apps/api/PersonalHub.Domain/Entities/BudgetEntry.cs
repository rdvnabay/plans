using PersonalHub.Domain.Enums;

namespace PersonalHub.Domain.Entities;

public sealed class BudgetEntry
{
    public Guid Id { get; private set; } = Guid.NewGuid();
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

    public static BudgetEntry Create(
        string userId, BudgetScope scope, BudgetEntryType type, decimal amount,
        string category, string? description, DateOnly entryDate, string? memberName, DateTime now)
    {
        var entry = new BudgetEntry { UserId = userId, CreatedAt = now };
        entry.Update(scope, type, amount, category, description, entryDate, memberName, now);
        return entry;
    }

    public void Update(
        BudgetScope scope, BudgetEntryType type, decimal amount,
        string category, string? description, DateOnly entryDate, string? memberName, DateTime now)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        Scope = scope;
        Type = type;
        Amount = decimal.Round(amount, 2, MidpointRounding.AwayFromZero);
        Category = category.Trim();
        Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        EntryDate = entryDate;
        MemberName = string.IsNullOrWhiteSpace(memberName) ? null : memberName.Trim();
        UpdatedAt = now;
    }
}
