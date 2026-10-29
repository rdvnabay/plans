using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.Goals;

namespace PersonalHub.Modules.Goals.Application.Internal;

// The validators accept the goal period and module key in any casing, while the domain and the stored data use the
// canonical lowercase value; handlers convert before calling the domain.
internal static class GoalCanonicalValues
{
    // An unknown period is returned as given so that the domain rejects it.
    public static string PeriodType(string value) =>
        GoalPeriods.All.FirstOrDefault(period => string.Equals(period, value, StringComparison.OrdinalIgnoreCase)) ?? value;

    public static SessionModule? Module(string key) =>
        SessionModules.All.FirstOrDefault(module => string.Equals(module.Key, key, StringComparison.OrdinalIgnoreCase));
}
