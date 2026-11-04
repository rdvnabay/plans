namespace PersonalHub.Api.ErrorHandling;

/// <summary>
/// Kullanıcıya gösterilen çerçeve metinleri. Üye adı <c>Resources/ProblemMessages.resx</c> içindeki anahtarın
/// kendisidir; anahtar her yerde bu numaralandırma üzerinden kullanılır, metin dosyasında serbest dize aranmaz.
/// </summary>
internal enum ProblemText
{
    ValidationTitle,
    ValidationDetail,
    RuleTitle,
    RuleDetail,
    UnauthorizedTitle,
    UnauthorizedDetail,
    ForbiddenTitle,
    ForbiddenDetail,
    NotFoundTitle,
    NotFoundDetail,
    ConflictTitle,
    ConflictDetail,
    TooManyRequestsTitle,
    TooManyRequestsDetail,
    UnexpectedTitle,
    UnexpectedDetail,
    BadRequestTitle,
    BadRequestDetail,
    PayloadTooLargeTitle,
    PayloadTooLargeDetail,
    UnsupportedMediaTypeTitle,
    UnsupportedMediaTypeDetail,
    AlreadyExistsTitle,
    AlreadyExistsDetail,
    UnreadableDetail,
    BindingMissingRequired,
    BindingMissingKeyOrValue,
    BindingMissingBody,
    BindingValueMustNotBeNull,
    BindingInvalidValue,
    BindingValueMustBeNumber,
    BindingTooManyErrors,
}
