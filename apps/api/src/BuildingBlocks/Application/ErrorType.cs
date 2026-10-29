namespace PersonalHub.BuildingBlocks.Application;

/// <summary>Hatanın HTTP durum kodunu ve eski istemciler için Türkçe metnini belirleyen tür.</summary>
public enum ErrorType
{
    Failure = 0,

    /// <summary>400; istek gövdesi veya alan değerleri geçersiz.</summary>
    Validation,

    /// <summary>400; istek geçerli ama kaydın mevcut durumu işleme izin vermiyor (iş kuralı).</summary>
    Rule,

    NotFound,
    Conflict,
    Unauthorized,
    Forbidden
}
