namespace PersonalHub.BuildingBlocks.Domain.SharedKernel;

/// <summary>A module that records study sessions: its type, API key and display name.</summary>
public sealed record SessionModule(ModuleType Type, string Key, string Name);
