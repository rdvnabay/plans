namespace PersonalHub.Application.Exceptions;

/// <summary>Kayıt istemcinin bildiği sürümden sonra değişti (409); istemci güncel hali çekip birleştirmelidir.</summary>
public sealed class ConflictException(string message) : Exception(message);
