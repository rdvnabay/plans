using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

internal readonly record struct TechPortfolioProjectId(Guid Value)
{
    public static TechPortfolioProjectId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
