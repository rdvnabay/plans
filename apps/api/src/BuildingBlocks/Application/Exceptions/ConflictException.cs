namespace PersonalHub.BuildingBlocks.Application.Exceptions;

/// <summary>
/// Kayıt istemcinin bildiği sürümden sonra değişti ya da aynı kayıt eşzamanlı oluşturuldu (409);
/// istemci güncel hali çekip birleştirmelidir.
/// </summary>
public sealed class ConflictException : Exception
{
    public ConflictException(string message)
        : base(message)
    {
    }

    public ConflictException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}
