using ArchUnitNET.Domain;
using ArchUnitNET.Fluent;
using ArchUnitNET.Loader;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.Modules.Activity;
using PersonalHub.Domain.Entities;
using PersonalHub.Infrastructure.Data;
using static ArchUnitNET.Fluent.ArchRuleDefinition;
using Assembly = System.Reflection.Assembly;

namespace PersonalHub.Tests.Architecture;

/// <summary>Enforces the inward dependency direction (ARC-01) and thin controllers (ARC-05).</summary>
public sealed class LayerDependencyTests
{
    private const string Application = @"^PersonalHub\.Application(\..+)?$";
    private const string Infrastructure = @"^PersonalHub\.Infrastructure(\..+)?$";
    private const string Api = @"^PersonalHub\.Api(\..+)?$";
    private const string EntityFramework = @"^Microsoft\.EntityFrameworkCore(\..+)?$";
    private const string AspNetCore = @"^Microsoft\.AspNetCore(\..+)?$";

    // Known ARC-05 violation: queries the DbContext directly; remove once Health gets an application layer.
    private const string ControllerAllowedToUseInfrastructure = "HealthController";

    private static readonly Assembly DomainAssembly = typeof(StudySession).Assembly;
    private static readonly Assembly ApplicationAssembly = typeof(IStudySessionRepository).Assembly;
    private static readonly Assembly InfrastructureAssembly = typeof(PersonalHubDbContext).Assembly;
    private static readonly Assembly ApiAssembly = typeof(Program).Assembly;

    private static readonly ArchUnitNET.Domain.Architecture Architecture = new ArchLoader()
        .LoadAssemblies(DomainAssembly, ApplicationAssembly, InfrastructureAssembly, ApiAssembly)
        .Build();

    [Fact]
    public void DomainDependsOnNoOtherLayerOrFramework()
    {
        AssertHolds(Types().That().ResideInAssembly(DomainAssembly)
            .Should().NotDependOnAny(TypesIn(Application, Infrastructure, Api, EntityFramework, AspNetCore)));
    }

    [Fact]
    public void ApplicationDependsOnlyOnDomain()
    {
        AssertHolds(Types().That().ResideInAssembly(ApplicationAssembly)
            .Should().NotDependOnAny(TypesIn(Infrastructure, Api, EntityFramework, AspNetCore)));
    }

    [Fact]
    public void InfrastructureDoesNotDependOnApi()
    {
        AssertHolds(Types().That().ResideInAssembly(InfrastructureAssembly)
            .Should().NotDependOnAny(TypesIn(Api)));
    }

    [Fact]
    public void ControllersDoNotUseInfrastructureDirectly()
    {
        AssertHolds(Classes().That().ResideInAssembly(ApiAssembly)
            .And().AreAssignableTo(typeof(ControllerBase))
            .And().DoNotHaveName(ControllerAllowedToUseInfrastructure)
            .Should().NotDependOnAny(TypesIn(Infrastructure, EntityFramework)));
    }

    private static IObjectProvider<IType> TypesIn(params string[] namespacePatterns) =>
        Types().That().ResideInNamespaceMatching(string.Join("|", namespacePatterns));

    private static void AssertHolds(IArchRule rule)
    {
        var violations = rule.Evaluate(Architecture)
            .Where(result => !result.Passed)
            .Select(result => result.Description)
            .ToList();

        Assert.True(violations.Count == 0, string.Join(Environment.NewLine, violations));
    }
}
