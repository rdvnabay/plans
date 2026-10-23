
namespace PersonalHub.Application.Modules.DailyTimeline.Contracts;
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
