namespace PersonalHub.Modules.UserModules.Application.Contracts;

public sealed record ModuleDefinition(string Key, string Name, string Description, string Route, bool IsCore, bool EnabledByDefault);
