namespace PersonalHub.Application.Modules.DailyTimeline;

public sealed record DailyTimelineActivityRequest(
    Guid Id,
    string Title,
    string Type,
    string? Start,
    string? End,
    string? Note,
    Guid? LinkedBookId,
    string? LinkedBookTitle,
    string? SourceRecordId,
    string? SourceModuleKey,
    string? Status,
    int? PagesRead,
    string? SourceLabel = null,
    string? ExamType = null,
    string? TargetUnit = null,
    int? TargetValue = null,
    string? Category = null,
    // Tekrarlayan planın o günkü örneğiyse kuralın kimliği; kayıtla örnek o gün için kalıcılaşır.
    Guid? RecurringPlanId = null) : IPlanContentRequest;

public sealed record SaveDailyTimelineDayRequest(
    string WakeTime,
    string SleepTime,
    IReadOnlyList<DailyTimelineActivityRequest> Activities,
    // Bu gün artık gösterilmeyecek tekrar kuralları (ör. örneği silinenler). Mevcut listeye eklenir;
    // gönderilen etkinliklerdeki RecurringPlanId'ler de kendiliğinden işlenir.
    IReadOnlyList<Guid>? HandledRecurringPlanIds = null,
    // Verilirse gün bu sürümde değilse 409 döner (kayıt yoksa sürüm 0); boşsa koşulsuz yazılır.
    int? ExpectedVersion = null,
    // Verilirse dört ritüel alanı birlikte yazılır (boşlar temizler); verilmezse mevcut değerler korunur.
    DayRitualsRequest? Rituals = null);

/// <summary>Güne başla / Günü kapat: gerçek uyanış ve yatış anı (UTC), ruh hali 1–5 ve gün sonu notu.</summary>
public sealed record DayRitualsRequest(DateTime? StartedAt, DateTime? ClosedAt, int? Mood, string? Note);

/// <summary>Güne tek plan ekleme/düzenleme isteği (kimlik sunucuda üretilir ya da rotadan gelir).</summary>
public sealed record SaveDailyTimelineActivityRequest(
    string Title,
    string Type,
    string? Start = null,
    string? End = null,
    string? Note = null,
    Guid? LinkedBookId = null,
    string? LinkedBookTitle = null,
    string? SourceRecordId = null,
    string? SourceModuleKey = null,
    string? SourceLabel = null,
    string? ExamType = null,
    string? TargetUnit = null,
    int? TargetValue = null,
    string? Status = null,
    int? PagesRead = null,
    string? Category = null) : IPlanContentRequest;

public sealed record DailyTimelineActivityDto(
    Guid Id,
    string Title,
    string Type,
    string? Start,
    string? End,
    string Note,
    Guid? LinkedBookId,
    string? LinkedBookTitle,
    string? SourceRecordId,
    string? SourceModuleKey,
    string Status,
    int? PagesRead,
    string? SourceLabel,
    string? ExamType,
    string? TargetUnit,
    int? TargetValue,
    Guid? RecurringPlanId,
    string? Category,
    // Tekrar kuralından türetilmiş, henüz kaydedilmemiş örnek.
    bool IsRecurringInstance);

public sealed record DailyTimelineDayDto(
    DateOnly Date,
    string WakeTime,
    string SleepTime,
    IReadOnlyList<DailyTimelineActivityDto> Activities,
    // Gün hiç kaydedilmemişse (yalnızca tekrar örnekleri varsa) boş.
    DateTime? UpdatedAt,
    IReadOnlyList<Guid> HandledRecurringPlanIds,
    // Kayıt yoksa 0.
    int Version,
    DateTime? StartedAt = null,
    DateTime? ClosedAt = null,
    int? Mood = null,
    string? Note = null);
