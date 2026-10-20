namespace PersonalHub.Api.Configuration;

/// <summary>Where Data Protection keys are persisted outside Development.</summary>
public sealed class DataProtectionKeyOptions
{
    public const string SectionName = "DataProtection";

    public string KeysPath { get; set; } = string.Empty;
}
