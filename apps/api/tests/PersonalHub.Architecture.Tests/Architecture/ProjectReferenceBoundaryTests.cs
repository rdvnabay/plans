using System.Xml.Linq;

namespace PersonalHub.Architecture.Tests.Architecture;

/// <summary>Freezes the current project graph so a new reference requires an explicit architecture decision.</summary>
public sealed class ProjectReferenceBoundaryTests
{
    private static readonly IReadOnlyDictionary<string, string[]> AllowedProjectReferences = new Dictionary<string, string[]>(StringComparer.Ordinal)
    {
        ["PersonalHub.Api"] = ["PersonalHub.Application", "PersonalHub.Infrastructure", "PersonalHub.Modules.Budget.Api", "PersonalHub.Modules.Budget.Infrastructure"],
        ["PersonalHub.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Domain"],
        ["PersonalHub.Domain"] = [],
        ["PersonalHub.Infrastructure"] = ["PersonalHub.Application"],
        ["PersonalHub.Tests"] = ["PersonalHub.Api", "PersonalHub.Application", "PersonalHub.Domain", "PersonalHub.Infrastructure"],
        ["PersonalHub.Architecture.Tests"] = ["PersonalHub.Api", "PersonalHub.Application", "PersonalHub.Domain", "PersonalHub.Infrastructure"],
        ["PersonalHub.BuildingBlocks.Domain"] = [],
        ["PersonalHub.BuildingBlocks.Application"] = [],
        ["PersonalHub.BuildingBlocks.Infrastructure"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.BuildingBlocks.Web"] = ["PersonalHub.BuildingBlocks.Application"],
        ["PersonalHub.Modules.Budget.Domain"] = ["PersonalHub.BuildingBlocks.Domain"],
        ["PersonalHub.Modules.Budget.Application"] = ["PersonalHub.BuildingBlocks.Application", "PersonalHub.Modules.Budget.Domain"],
        ["PersonalHub.Modules.Budget.Infrastructure"] = ["PersonalHub.BuildingBlocks.Infrastructure", "PersonalHub.Modules.Budget.Application", "PersonalHub.Modules.Budget.Domain"],
        ["PersonalHub.Modules.Budget.Api"] = ["PersonalHub.BuildingBlocks.Web", "PersonalHub.Modules.Budget.Application", "PersonalHub.Modules.Budget.Contracts"],
        ["PersonalHub.Modules.Budget.Contracts"] = []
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
