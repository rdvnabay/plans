namespace PersonalHub.BuildingBlocks.Application;

/// <summary>Modüllerden bağımsız, ortak hatalar. Her kod istemcinin hata kataloğunda karşılığı olmalıdır.</summary>
public static class CommonErrors
{
    public static readonly Error ValidationFailed =
        new("Validation.Failed", "One or more validation errors occurred.", ErrorType.Validation);

    public static readonly Error Invalid =
        new("Validation.Invalid", "The value is invalid.", ErrorType.Validation);

    public static readonly Error NotFound =
        new("Common.NotFound", "The requested resource was not found.", ErrorType.NotFound);

    public static readonly Error Conflict =
        new("Common.Conflict", "The record was changed elsewhere.", ErrorType.Conflict);

    public static readonly Error Unauthorized =
        new("Auth.Unauthorized", "Authentication is required.", ErrorType.Unauthorized);

    public static readonly Error Forbidden =
        new("Auth.Forbidden", "You do not have permission to perform this action.", ErrorType.Forbidden);

    public static readonly Error Unexpected =
        new("Server.Unexpected", "An unexpected error occurred.", ErrorType.Failure);
}
