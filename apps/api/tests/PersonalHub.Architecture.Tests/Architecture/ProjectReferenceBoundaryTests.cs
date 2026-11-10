using System.Xml.Linq;

namespace PersonalHub.Architecture.Tests.Architecture;

/// <summary>Freezes the current project graph so a new reference requires an explicit architecture decision.</summary>
public sealed class ProjectReferenceBoundaryTests
{
    private static readonly IReadOnlyDictionary<string, string[]> AllowedProjectReferences = new Dictionary<string, string[]>(StringComparer.Ordinal)
    {
        ["PersonalHub.Api"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.BuildingBlocks.Domain", "PersonalHub.Infrastructure", "PersonalHub.Modules.Auth.Api", "PersonalHub.Modules.Auth.Infrastructure", "PersonalHub.Modules.Books.Api", "PersonalHub.Modules.Books.Infrastructure", "PersonalHub.Modules.Budget.Api", "PersonalHub.Modules.Budget.Infrastructure", "PersonalHub.Modules.Courses.Api", "PersonalHub.Modules.Courses.Infrastructure", "PersonalHub.Modules.DailyTimeline.Api", "PersonalHub.Modules.DailyTimeline.Contracts", "PersonalHub.Modules.DailyTimeline.Infrastructure", "PersonalHub.Modules.Exams.Api", "PersonalHub.Modules.Exams.Contracts", "PersonalHub.Modules.Exams.Infrastructure", "PersonalHub.Modules.Goals.Api", "PersonalHub.Modules.Goals.Infrastructure", "PersonalHub.Modules.Health.Api", "PersonalHub.Modules.Health.Infrastructure", "PersonalHub.Modules.Islam.Api", "PersonalHub.Modules.Islam.Infrastructure", "PersonalHub.Modules.Languages.Api", "PersonalHub.Modules.Languages.Infrastructure", "PersonalHub.Modules.RecurringPlans.Api", "PersonalHub.Modules.RecurringPlans.Contracts", "PersonalHub.Modules.RecurringPlans.Infrastructure", "PersonalHub.Modules.Sports.Api", "PersonalHub.Modules.Sports.Contracts", "PersonalHub.Modules.Sports.Infrastructure", "PersonalHub.Modules.StudySessions.Api", "PersonalHub.Modules.StudySessions.Application", "PersonalHub.Modules.StudySessions.Domain", "PersonalHub.Modules.StudySessions.Infrastructure", "PersonalHub.Modules.Tech.Api", "PersonalHub.Modules.Tech.Infrastructure", "PersonalHub.Modules.Users.Api", "PersonalHub.Modules.Users.Contracts", "PersonalHub.Modules.Users.Infrastructure"],
        ["PersonalHub.Infrastructure"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Modules.Users.Contracts"],
        ["PersonalHub.Tests"] = ["PersonalHub.Api", "PersonalHub.BuildingBlocks.Domain", "PersonalHub.Infrastructure", "PersonalHub.Modules.RecurringPlans.Domain", "PersonalHub.Modules.DailyTimeline.Domain", "PersonalHub.Modules.DailyTimeline.Application", "PersonalHub.Modules.DailyTimeline.Api", "PersonalHub.Modules.DailyTimeline.Contracts", "PersonalHub.Modules.DailyTimeline.Infrastructure", "PersonalHub.Modules.Goals.Domain", "PersonalHub.Modules.Goals.Application", "PersonalHub.Modules.Goals.Api", "PersonalHub.Modules.Goals.Contracts", "PersonalHub.Modules.Goals.Infrastructure", "PersonalHub.Modules.Sports.Api", "PersonalHub.Modules.Sports.Application", "PersonalHub.Modules.Sports.Contracts", "PersonalHub.Modules.Sports.Domain", "PersonalHub.Modules.Books.Api", "PersonalHub.Modules.Books.Application", "PersonalHub.Modules.Books.Domain", "PersonalHub.Modules.Books.Infrastructure", "PersonalHub.Modules.Islam.Infrastructure", "PersonalHub.Modules.Languages.Api", "PersonalHub.Modules.Languages.Infrastructure", "PersonalHub.Modules.Languages.Application", "PersonalHub.Modules.Languages.Domain", "PersonalHub.Modules.Tech.Api", "PersonalHub.Modules.Tech.Infrastructure", "PersonalHub.Modules.Tech.Application", "PersonalHub.Modules.Tech.Domain", "PersonalHub.Modules.Health.Api", "PersonalHub.Modules.Health.Application", "PersonalHub.Modules.Health.Contracts", "PersonalHub.Modules.Health.Domain", "PersonalHub.Modules.Health.Infrastructure", "PersonalHub.Modules.Exams.Application", "PersonalHub.Modules.Exams.Contracts", "PersonalHub.Modules.Exams.Domain", "PersonalHub.Modules.Exams.Infrastructure", "PersonalHub.Modules.StudySessions.Application", "PersonalHub.Modules.StudySessions.Domain", "PersonalHub.Modules.StudySessions.Infrastructure", "PersonalHub.Modules.Auth.Application", "PersonalHub.Modules.Auth.Infrastructure", "PersonalHub.Modules.Users.Infrastructure"],
        ["PersonalHub.Architecture.Tests"] = ["PersonalHub.Api", "PersonalHub.BuildingBlocks.Domain", "PersonalHub.Infrastructure", "PersonalHub.Modules.RecurringPlans.Application", "PersonalHub.Modules.Sports.Api", "PersonalHub.Modules.Sports.Application", "PersonalHub.Modules.Sports.Contracts", "PersonalHub.Modules.Sports.Domain", "PersonalHub.Modules.Books.Application", "PersonalHub.Modules.Islam.Application", "PersonalHub.Modules.Languages.Application", "PersonalHub.Modules.Tech.Application", "PersonalHub.Modules.Health.Application", "PersonalHub.Modules.Users.Application", "PersonalHub.Modules.Exams.Application", "PersonalHub.Modules.StudySessions.Application", "PersonalHub.Modules.Auth.Application", "PersonalHub.Modules.DailyTimeline.Domain", "PersonalHub.Modules.DailyTimeline.Application", "PersonalHub.Modules.DailyTimeline.Api", "PersonalHub.Modules.DailyTimeline.Contracts", "PersonalHub.Modules.Goals.Domain", "PersonalHub.Modules.Goals.Application", "PersonalHub.Modules.Goals.Api", "PersonalHub.Modules.Goals.Contracts", "PersonalHub.Modules.Courses.Application"],
        ["PersonalHub.BuildingBlocks.Domain"] = [],
        ["PersonalHub.BuildingBlocks.Application"] = [],
        ["PersonalHub.BuildingBlocks.Infrastructure"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.BuildingBlocks.Web"] = ["PersonalHub.BuildingBlocks.Application"],
        ["PersonalHub.Modules.Budget.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Budget.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Budget.Domain"],
        ["PersonalHub.Modules.Budget.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Modules.Budget.Application", "PersonalHub.Modules.Budget.Domain"],
        ["PersonalHub.Modules.Budget.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Budget.Application", "PersonalHub.Modules.Budget.Contracts"],
        ["PersonalHub.Modules.Budget.Contracts"] = [],
        ["PersonalHub.Modules.Courses.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Courses.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Courses.Domain"],
        ["PersonalHub.Modules.Courses.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Modules.Courses.Application", "PersonalHub.Modules.Courses.Domain"],
        ["PersonalHub.Modules.Courses.Api"] = ["PersonalHub.BuildingBlocks.Validation", "PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Courses.Application", "PersonalHub.Modules.Courses.Contracts"],
        ["PersonalHub.Modules.Courses.Contracts"] = [],
        ["PersonalHub.Modules.DailyTimeline.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.DailyTimeline.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.DailyTimeline.Contracts", "PersonalHub.Modules.DailyTimeline.Domain", "PersonalHub.Modules.RecurringPlans.Contracts"],
        ["PersonalHub.Modules.DailyTimeline.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.DailyTimeline.Application", "PersonalHub.Modules.DailyTimeline.Contracts"],
        ["PersonalHub.Modules.DailyTimeline.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.DailyTimeline.Application", "PersonalHub.Modules.DailyTimeline.Domain"],
        ["PersonalHub.Modules.DailyTimeline.Contracts"] = [],
        ["PersonalHub.Modules.RecurringPlans.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.RecurringPlans.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.DailyTimeline.Contracts", "PersonalHub.Modules.RecurringPlans.Contracts", "PersonalHub.Modules.RecurringPlans.Domain"],
        ["PersonalHub.Modules.RecurringPlans.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.RecurringPlans.Application", "PersonalHub.Modules.RecurringPlans.Contracts"],
        ["PersonalHub.Modules.RecurringPlans.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.RecurringPlans.Application", "PersonalHub.Modules.RecurringPlans.Domain"],
        ["PersonalHub.Modules.RecurringPlans.Contracts"] = [],
        ["PersonalHub.Modules.Sports.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Sports.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Sports.Contracts", "PersonalHub.Modules.Sports.Domain"],
        ["PersonalHub.Modules.Sports.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.Sports.Application", "PersonalHub.Modules.Sports.Contracts", "PersonalHub.Modules.Sports.Domain", "PersonalHub.Modules.StudySessions.Application", "PersonalHub.Modules.StudySessions.Domain", "PersonalHub.Modules.Users.Contracts"],
        ["PersonalHub.Modules.Sports.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Sports.Application", "PersonalHub.Modules.Sports.Contracts"],
        ["PersonalHub.Modules.Sports.Contracts"] = [],
        ["PersonalHub.Modules.Books.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Books.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Books.Domain"],
        ["PersonalHub.Modules.Books.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.Books.Application", "PersonalHub.Modules.Books.Contracts", "PersonalHub.Modules.Books.Domain", "PersonalHub.Modules.StudySessions.Contracts", "PersonalHub.Modules.Users.Contracts"],
        ["PersonalHub.Modules.Books.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Books.Application"],
        ["PersonalHub.Modules.Books.Contracts"] = [],
        ["PersonalHub.Modules.Islam.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Islam.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Islam.Domain"],
        ["PersonalHub.Modules.Islam.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Islam.Application"],
        ["PersonalHub.Modules.Islam.Contracts"] = [],
        ["PersonalHub.Modules.Islam.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.Islam.Application", "PersonalHub.Modules.Islam.Contracts", "PersonalHub.Modules.Islam.Domain", "PersonalHub.Modules.StudySessions.Application", "PersonalHub.Modules.StudySessions.Domain", "PersonalHub.Modules.Users.Contracts"],
        ["PersonalHub.Modules.Languages.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Languages.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Languages.Domain"],
        ["PersonalHub.Modules.Languages.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Languages.Application"],
        ["PersonalHub.Modules.Languages.Contracts"] = [],
        ["PersonalHub.Modules.Languages.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.Languages.Application", "PersonalHub.Modules.Languages.Contracts", "PersonalHub.Modules.Languages.Domain", "PersonalHub.Modules.StudySessions.Application", "PersonalHub.Modules.StudySessions.Domain"],
        ["PersonalHub.Modules.Tech.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Tech.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Tech.Domain"],
        ["PersonalHub.Modules.Tech.Api"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Tech.Application"],
        ["PersonalHub.Modules.Tech.Contracts"] = [],
        ["PersonalHub.Modules.Tech.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.StudySessions.Application", "PersonalHub.Modules.StudySessions.Domain", "PersonalHub.Modules.Tech.Application", "PersonalHub.Modules.Tech.Contracts", "PersonalHub.Modules.Tech.Domain"],
        ["PersonalHub.Modules.Health.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Health.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Health.Contracts", "PersonalHub.Modules.Health.Domain"],
        ["PersonalHub.Modules.Health.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.Health.Application", "PersonalHub.Modules.Health.Contracts", "PersonalHub.Modules.Health.Domain", "PersonalHub.Modules.Users.Contracts"],
        ["PersonalHub.Modules.Health.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Health.Application"],
        ["PersonalHub.Modules.Health.Contracts"] = [],
        ["PersonalHub.Modules.Users.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Exams.Contracts", "PersonalHub.Modules.Users.Contracts"],
        ["PersonalHub.Modules.Users.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Exams.Contracts", "PersonalHub.Modules.Users.Application"],
        ["PersonalHub.Modules.Users.Contracts"] = [],
        ["PersonalHub.Modules.Users.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.Users.Application", "PersonalHub.Modules.Users.Contracts"],
        ["PersonalHub.Modules.Exams.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Exams.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Exams.Contracts", "PersonalHub.Modules.Exams.Domain"],
        ["PersonalHub.Modules.Exams.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.Exams.Application", "PersonalHub.Modules.Exams.Contracts", "PersonalHub.Modules.Exams.Domain", "PersonalHub.Modules.StudySessions.Application", "PersonalHub.Modules.StudySessions.Domain", "PersonalHub.Modules.Users.Contracts"],
        ["PersonalHub.Modules.Exams.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Exams.Application", "PersonalHub.Modules.Exams.Contracts"],
        ["PersonalHub.Modules.Exams.Contracts"] = [],
        ["PersonalHub.Modules.StudySessions.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.StudySessions.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.StudySessions.Domain"],
        ["PersonalHub.Modules.StudySessions.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.StudySessions.Application"],
        ["PersonalHub.Modules.StudySessions.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.StudySessions.Application", "PersonalHub.Modules.StudySessions.Contracts", "PersonalHub.Modules.StudySessions.Domain", "PersonalHub.Modules.Users.Contracts"],
        ["PersonalHub.Modules.StudySessions.Contracts"] = [],
        ["PersonalHub.Modules.Auth.Application"] = ["PersonalHub.BuildingBlocks.Application"],
        ["PersonalHub.Modules.Auth.Infrastructure"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.Auth.Application"],
        ["PersonalHub.Modules.Auth.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Auth.Application"],
        ["PersonalHub.Modules.Auth.Contracts"] = [],
        ["PersonalHub.Modules.Goals.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Goals.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.BuildingBlocks.Domain", "PersonalHub.Modules.Goals.Contracts", "PersonalHub.Modules.Goals.Domain", "PersonalHub.Modules.Sports.Contracts", "PersonalHub.Modules.StudySessions.Contracts", "PersonalHub.Modules.Users.Contracts"],
        ["PersonalHub.Modules.Goals.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Infrastructure", "PersonalHub.Modules.Goals.Application", "PersonalHub.Modules.Goals.Domain"],
        ["PersonalHub.Modules.Goals.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Goals.Application", "PersonalHub.Modules.Goals.Contracts", "PersonalHub.Modules.Goals.Domain"],
        ["PersonalHub.Modules.Goals.Contracts"] = []
    };

    [Fact]
    public void ApiProjectsAndReferencesMatchTheAllowlist()
    {
        var apiRoot = FindApiRoot();
        var projectFiles = Directory.EnumerateFiles(apiRoot, "*.csproj", SearchOption.AllDirectories)
            .Where(path => !path.Split(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)
                .Any(part => part.Equals("bin", StringComparison.OrdinalIgnoreCase) || part.Equals("obj", StringComparison.OrdinalIgnoreCase)))
            .ToDictionary(path => Path.GetFileNameWithoutExtension(path)!, StringComparer.Ordinal);

        var unexpectedProjects = projectFiles.Keys.Except(AllowedProjectReferences.Keys, StringComparer.Ordinal).Order(StringComparer.Ordinal);
        var missingProjects = AllowedProjectReferences.Keys.Except(projectFiles.Keys, StringComparer.Ordinal).Order(StringComparer.Ordinal);
        Assert.True(!unexpectedProjects.Any() && !missingProjects.Any(),
            $"Update the project-reference allowlist when API projects are added or removed. Unexpected: [{string.Join(", ", unexpectedProjects)}]. Missing: [{string.Join(", ", missingProjects)}].");

        foreach (var (projectName, allowedReferences) in AllowedProjectReferences)
        {
            var projectPath = projectFiles[projectName];
            var projectDirectory = Path.GetDirectoryName(projectPath)!;
            var actualReferences = XDocument.Load(projectPath)
                .Descendants("ProjectReference")
                .Select(reference => reference.Attribute("Include")?.Value)
                .Where(include => !string.IsNullOrWhiteSpace(include))
                .Select(include => Path.GetFullPath(Path.Combine(projectDirectory, include!.Replace('\\', Path.DirectorySeparatorChar))))
                .Select(referencePath => Path.GetFileNameWithoutExtension(referencePath)!)
                .Order(StringComparer.Ordinal)
                .ToArray();
            var expectedReferences = allowedReferences.Order(StringComparer.Ordinal).ToArray();

            Assert.Equal(expectedReferences, actualReferences);
        }
    }

    private static string FindApiRoot()
    {
        for (var directory = new DirectoryInfo(AppContext.BaseDirectory); directory is not null; directory = directory.Parent)
        {
            if (File.Exists(Path.Combine(directory.FullName, "PersonalHub.slnx")))
            {
                return directory.FullName;
            }
        }

        throw new DirectoryNotFoundException("Could not find apps/api/PersonalHub.slnx above the test output directory.");
    }
}
