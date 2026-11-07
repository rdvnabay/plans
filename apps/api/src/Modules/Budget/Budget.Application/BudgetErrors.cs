using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Budget.Application;

/// <summary>Budget modülünün kararlı hata kodları.</summary>
public static class BudgetErrors
{
    public static readonly Error EntryNotFound = new(
        "Budget.Entry.NotFound",
        "The budget entry was not found.",
        ErrorType.NotFound
    );
}
