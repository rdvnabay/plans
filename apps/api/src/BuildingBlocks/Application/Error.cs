using System.Diagnostics.CodeAnalysis;

namespace PersonalHub.BuildingBlocks.Application;

[SuppressMessage("Naming", "CA1716:Identifiers should not match keywords", Justification = "Error is the Result companion type in ADR 0009.")]
public sealed record Error(string Code, string Description);
