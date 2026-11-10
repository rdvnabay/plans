using ArchUnitNET.Domain;
using ArchUnitNET.Fluent;
using ArchUnitNET.Loader;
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
            ["Auth"] = [],
            ["Books"] = [],
            ["Courses"] = [],
            ["DailyTimeline"] = [],
            ["Exams"] = [],
            ["Goals"] = [],
            ["Health"] = [],
            ["Islam"] = [],
            ["Languages"] = [],
            ["RecurringPlans"] = [],
            ["Sports"] = [],
            ["StudySessions"] = [],
            ["Tech"] = [],
            ["Users"] = []
        };

    private static readonly Assembly[] ApplicationAssemblies =
    [
        typeof(PersonalHub.Modules.RecurringPlans.Application.RecurringPlansModule).Assembly,
        typeof(PersonalHub.Modules.Sports.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.Books.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.Islam.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.Languages.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.Tech.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.Health.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.Users.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.Exams.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.StudySessions.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.Auth.Application.Options.AuthOptions).Assembly,
        typeof(PersonalHub.Modules.DailyTimeline.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.Goals.Application.DependencyInjection).Assembly,
        typeof(PersonalHub.Modules.Courses.Application.DependencyInjection).Assembly
    ];
    private static readonly string[] ExtractedModules = ["RecurringPlans", "Sports", "Books", "Islam", "Languages", "Tech", "Health", "Users", "StudySessions", "Auth", "DailyTimeline", "Goals", "Exams", "Courses"];
    private static readonly ArchUnitNET.Domain.Architecture Architecture = new ArchLoader()
        .LoadAssemblies(ApplicationAssemblies)
        .Build();

    [Fact]
    public void ModuleSetMatchesTheTransitionInventory()
    {
        var actualModules = ApplicationAssemblies.SelectMany(assembly => assembly.GetTypes())
            .Select(type => ModuleNameOf(type.Namespace))
            .Where(module => module is not null)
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

    private static string? ModuleNameOf(string? nameSpace)
    {
        if (nameSpace is null)
        {
            return null;
        }

        return ExtractedModules.FirstOrDefault(module =>
            nameSpace.StartsWith($"PersonalHub.Modules.{module}.Application.", StringComparison.Ordinal));
    }

    private static string NamespacePattern(IEnumerable<string> modules) =>
        string.Join("|", modules.Select(module => $@"^PersonalHub\.Modules\.{module}\.Application(\..+)?$"));
}
