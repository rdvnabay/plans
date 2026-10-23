namespace PersonalHub.BuildingBlocks.Application;

public sealed record Result<TValue>(bool IsSuccess, TValue? Value, Error? Error);
