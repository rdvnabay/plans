using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.RecurringPlans.Application;

/// <summary>RecurringPlans modülünün kararlı hata kodları.</summary>
public static class RecurringPlansErrors
{
    public static readonly Error RecurringPlanNotFound =
        new("RecurringPlans.RecurringPlan.NotFound", "The recurring plan was not found.", ErrorType.NotFound);
}
