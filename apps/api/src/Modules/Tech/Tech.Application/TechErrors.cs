using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Tech.Application;

/// <summary>Tech modülünün kararlı hata kodları.</summary>
public static class TechErrors
{
    public static readonly Error PhaseNotFound =
        new("Tech.Phase.NotFound", "The technology phase was not found.", ErrorType.NotFound);

    public static readonly Error TopicNotFound =
        new("Tech.Topic.NotFound", "The technology topic was not found.", ErrorType.NotFound);

    public static readonly Error ResourceNotFound =
        new("Tech.Resource.NotFound", "The technology resource was not found.", ErrorType.NotFound);

    public static readonly Error ProjectNotFound =
        new("Tech.Project.NotFound", "The technology project was not found.", ErrorType.NotFound);
}
