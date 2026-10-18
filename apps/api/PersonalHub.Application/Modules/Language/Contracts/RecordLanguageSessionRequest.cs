namespace PersonalHub.Application.Modules.Language.Contracts;

public sealed record RecordLanguageSessionRequest(
    int DurationMinutes,
    string ActivityType,
    string? Notes,
    // Geçmiş güne kayıt; verilmezse şimdiki zaman. Eski istemciler bu alanı göndermez.
    DateTimeOffset? SessionDate = null,
    // Karşılanan günlük plan bloğu; eski istemciler göndermez.
    Guid? PlanBlockId = null);
