using ArchUnitNET.Domain;
using ArchUnitNET.Fluent;
using ArchUnitNET.Loader;
using PersonalHub.Application.Modules.Activity.Abstractions;
using static ArchUnitNET.Fluent.ArchRuleDefinition;
using Assembly = System.Reflection.Assembly;

namespace PersonalHub.Architecture.Tests.Architecture;

/// <summary>
/// Keeps the known in-assembly module dependencies explicit during the incremental extraction.
/// Each edge is transitional inventory and must be replaced with a Contracts project reference
/// as its provider and consumer are split into separate projects.
/// </summary>
public sealed class ApplicationModuleDependencyTests
{
    private static readonly IReadOnlyDictionary<string, string[]> AllowedCrossModuleDependencies =
        new Dictionary<string, string[]>(StringComparer.Ordinal)
        {
            ["Activity"] = [],
            ["Books"] = [],
            ["DailyTimeline"] = [],
            ["Dashboard"] = ["Activity", "Exams"],
            ["Exams"] = ["Activity"],
            ["Export"] = ["Activity", "Exams"],
            ["Goals"] = ["Activity"],
            ["Health"] = [],
            ["Islam"] = ["Activity"],
            ["Language"] = ["Activity"],
            ["Sports"] = [],
            ["StudySessions"] = ["Activity"],
            ["Tech"] = ["Activity"],
            ["UserModules"] = [],
            ["UserPreferences"] = []
        };

    private static readonly Assembly[] ApplicationAssemblies = [typeof(IStudySessionRepository).Assembly, typeof(PersonalHub.Modules.RecurringPlans.Application.RecurringPlansModule).Assembly, typeof(PersonalHub.Modules.Sports.Application.DependencyInjection).Assembly, typeof(PersonalHub.Modules.Books.Application.DependencyInjection).Assembly, typeof(PersonalHub.Modules.Exams.Application.DependencyInjection).Assembly];
    private static readonly ArchUnitNET.Domain.Architecture Architecture = new ArchLoader()
        .LoadAssemblies(ApplicationAssemblies)
        .Build();

    [Fact]
    public void ModuleSetMatchesTheTransitionInventory()
    {
        var actualModules = ApplicationAssemblies.SelectMany(assembly => assembly.GetTypes())
            .Select(type => type.Namespace)
            .Where(nameSpace => nameSpace is not null && (nameSpace.StartsWith("PersonalHub.Application.Modules.", StringComparison.Ordinal) || nameSpace.StartsWith("PersonalHub.Modules.RecurringPlans.Application.", StringComparison.Ordinal) || nameSpace.StartsWith("PersonalHub.Modules.Sports.Application.", StringComparison.Ordinal) || nameSpace.StartsWith("PersonalHub.Modules.Books.Application.", StringComparison.Ordinal)))
            .Select(nameSpace => nameSpace!.StartsWith("PersonalHub.Modules.RecurringPlans.Application.", StringComparison.Ordinal) ? "RecurringPlans" : nameSpace.StartsWith("PersonalHub.Modules.Sports.Application.", StringComparison.Ordinal) ? "Sports" : nameSpace.StartsWith("PersonalHub.Modules.Books.Application.", StringComparison.Ordinal) ? "Books" : nameSpace.Split('.')[3])
            .Distinct(StringComparer.Ordinal)
            .Order(StringComparer.Ordinal)
            .ToArray();
        var expectedModules = AllowedCrossModuleDependencies.Keys.Order(StringComparer.Ordinal).ToArray();

        Assert.Equal(expectedModules, actualModules);
    }

    [Fact]
    public void ModulesDoNotDependOutsideTheDocumentedTransitionEdges()
    {
        foreach (var (consumer, allowedProviders) in AllowedCrossModuleDependencies)
        {
            var forbiddenProviders = AllowedCrossModuleDependencies.Keys
                .Except([consumer, .. allowedProviders], StringComparer.Ordinal)
                .ToArray();
            if (forbiddenProviders.Length == 0)
            {
                continue;
            }

            var consumerPattern = NamespacePattern([consumer]);
            var forbiddenPattern = NamespacePattern(forbiddenProviders);
            var rule = Types().That().ResideInNamespaceMatching(consumerPattern)
                .Should().NotDependOnAny(Types().That().ResideInNamespaceMatching(forbiddenPattern));
            var violations = rule.Evaluate(Architecture)
                .Where(result => !result.Passed)
                .Select(result => result.Description)
                .ToArray();

            Assert.True(violations.Length == 0,
                $"{consumer} may depend only on its own module and the documented transitional providers ({string.Join(", ", allowedProviders)}).{Environment.NewLine}{string.Join(Environment.NewLine, violations)}");
        }
    }

    private static string NamespacePattern(IEnumerable<string> modules) =>
        string.Join("|", modules.Select(module => string.Equals(module, "RecurringPlans", StringComparison.Ordinal) || string.Equals(module, "Sports", StringComparison.Ordinal) || string.Equals(module, "Books", StringComparison.Ordinal)
            ? (string.Equals(module, "RecurringPlans", StringComparison.Ordinal) ? @"^PersonalHub\.Modules\.RecurringPlans\.Application(\..+)?$" : string.Equals(module, "Sports", StringComparison.Ordinal) ? @"^PersonalHub\.Modules\.Sports\.Application(\..+)?$" : @"^PersonalHub\.Modules\.Books\.Application(\..+)?$")
            : $@"^PersonalHub\.Application\.Modules\.{module}(\..+)?$"));
}
