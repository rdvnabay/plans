namespace PersonalHub.Modules.Auth.Application.Options;

public sealed class GoogleAuthOptions
{
    /// <summary>OAuth client IDs (web, Android, iOS) whose ID tokens are accepted as the audience.</summary>
    public string[] ClientIds { get; set; } = [];

    public bool Enabled => ClientIds.Any(id => !string.IsNullOrWhiteSpace(id));
}
