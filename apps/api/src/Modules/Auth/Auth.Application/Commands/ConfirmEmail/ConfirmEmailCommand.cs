using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Auth.Application.Commands.ConfirmEmail;

/// <summary>Confirms the signed-in account's address with a mailed code.</summary>
public sealed record ConfirmEmailCommand(Guid UserId, string? Code) : ICommand;
