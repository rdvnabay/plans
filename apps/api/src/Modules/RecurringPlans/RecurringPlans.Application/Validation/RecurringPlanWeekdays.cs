namespace PersonalHub.Modules.RecurringPlans.Application.Validation;

internal static class RecurringPlanWeekdays
{
    public const string Message = "Hafta günleri 1 (Pazartesi) ile 7 (Pazar) arasında ve tekrarsız olmalıdır.";

    public static bool AreValid(IReadOnlyList<int> weekdays) =>
        weekdays.All(day => day is >= 1 and <= 7)
        && weekdays.Distinct().Count() == weekdays.Count;
}
