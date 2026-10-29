namespace PersonalHub.BuildingBlocks.Application.Exceptions;

public sealed class ForbiddenAccessException(string message) : Exception(message);
