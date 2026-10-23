namespace PersonalHub.Application.Modules.DailyTimeline.Contracts;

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
