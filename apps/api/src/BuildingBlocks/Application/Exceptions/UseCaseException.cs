namespace PersonalHub.BuildingBlocks.Application.Exceptions;

/// <summary>
/// Beklenen (iş kuralı) bir hatayı API sınırına taşır. <see cref="Error"/> durum kodunu, <c>code</c> ve
/// <c>params</c> alanlarını belirler; kullanıcı metnini istemci <c>code</c> üzerinden üretir.
/// <para>
/// Beklenen hatalar için genel <see cref="Exception"/>, <see cref="ArgumentException"/> veya
/// <see cref="InvalidOperationException"/> kullanılmaz: bunlar beklenmeyen durum içindir ve kullanıcıya
/// gösterilecek metni taşımaz (REL-01). Domain invariant ihlalleri tipli domain exception ile bildirilir.
/// </para>
/// </summary>
public sealed class UseCaseException : Exception
{
    public UseCaseException(Error error)
        : base(error.Description) => Error = error;

    public Error Error { get; }
}
