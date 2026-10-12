using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.RecordSession;

public sealed record RecordLanguageSessionCommand(
    string UserId,
    string LanguageCode,
    RecordLanguageSessionRequest Request);
