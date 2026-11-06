using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Auth.Application.Commands.ResendConfirmation;

/// <summary>Sends a fresh confirmation code to the signed-in account when its address is still unconfirmed.</summary>
public sealed record ResendConfirmationCommand(Guid UserId) : ICommand;
