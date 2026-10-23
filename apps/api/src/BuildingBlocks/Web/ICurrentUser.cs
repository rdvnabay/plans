namespace PersonalHub.BuildingBlocks.Web;

/// <summary>Authenticated request user identity exposed to HTTP modules.</summary>
public interface ICurrentUser
{
    string Id { get; }
}
