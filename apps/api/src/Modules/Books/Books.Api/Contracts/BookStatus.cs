namespace PersonalHub.Modules.Books.Api.Contracts;

/// <summary>Kitap durumunun HTTP sözleşmesi. Domain enum'undan bağımsızdır; Application use case'i tarafından dönüştürülür.</summary>
public enum BookStatus
{
    Planned = 1,
    Reading = 2,
    Done = 3,
    Paused = 4
}
