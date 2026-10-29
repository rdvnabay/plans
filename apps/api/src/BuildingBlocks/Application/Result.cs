namespace PersonalHub.BuildingBlocks.Application;

/// <summary>
/// Beklenen (iş kuralı) hatalar exception ile değil Result ile taşınır.
/// Exception yalnızca beklenmeyen durumlar içindir.
/// </summary>
public class Result
{
    private readonly Error? _error;

    protected Result(Error? error) => _error = error;

    public bool IsSuccess => _error is null;

    public bool IsFailure => !IsSuccess;

    public Error Error =>
        _error ?? throw new InvalidOperationException("A successful Result has no error. Check IsFailure first.");

    public static Result Success() => new(null);

    public static Result Failure(Error error)
    {
        ArgumentNullException.ThrowIfNull(error);
        return new Result(error);
    }

    public static Result<T> Success<T>(T value) => new(value, null);

    public static Result<T> Failure<T>(Error error)
    {
        ArgumentNullException.ThrowIfNull(error);
        return new Result<T>(default, error);
    }

#pragma warning disable CA2225
    public static implicit operator Result(Error error) => Failure(error);
#pragma warning restore CA2225
}

public sealed class Result<T> : Result
{
    private readonly T? _value;

    internal Result(T? value, Error? error)
        : base(error) => _value = value;

    public T Value => IsSuccess
        ? _value!
        : throw new InvalidOperationException("A failed Result has no value. Check IsSuccess first.");

    // Adlandırılmış alternatifler: Result.Success / Result.Failure
#pragma warning disable CA2225
    public static implicit operator Result<T>(T value) => Success(value);

    public static implicit operator Result<T>(Error error) => Failure<T>(error);
#pragma warning restore CA2225
}
