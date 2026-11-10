using PersonalHub.Api.Modules;

namespace PersonalHub.Api.Modularity;

internal static class ModuleRegistry
{
    public static IReadOnlyList<IModule> CreateModules()
    {
        IModule[] modules =
        [
            new BudgetHostModule(),
            new CoursesHostModule(),
            new IslamModule(),
            new StudySessionsModule(),
            new TechModule(),
            new UsersModule(),
            new DailyTimelineModule(),
            new RecurringPlansModule(),
            new BooksModule(),
            new ExamsModule(),
            new GoalsModule(),
            new HealthModule(),
            new LanguagesModule(),
            new SportsModule(),
            new AuthModule()
        ];

        ValidateModules(modules);

        return Array.AsReadOnly(modules);
    }

    private static void ValidateModules(IReadOnlyCollection<IModule> modules)
    {
        var unnamedModule = modules.FirstOrDefault(
            module => string.IsNullOrWhiteSpace(module.Name));

        if (unnamedModule is not null)
        {
            throw new InvalidOperationException(
                "Every registered module must have a non-empty name.");
        }

        var duplicateName = modules
            .GroupBy(module => module.Name, StringComparer.OrdinalIgnoreCase)
            .FirstOrDefault(group => group.Count() > 1);

        if (duplicateName is not null)
        {
            throw new InvalidOperationException(
                $"Module name '{duplicateName.Key}' is registered more than once.");
        }
    }
}
