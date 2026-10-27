namespace PersonalHub.Modules.Users.Api.Contracts;

public sealed record UpdateModulePreferencesRequest(IReadOnlyCollection<string> EnabledModuleKeys);
