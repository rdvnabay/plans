using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Application.Modules.DailyTimeline.Contracts;
/// <summary>Günlük etkinlik ve tekrarlayan plan isteklerinin ortak plan içeriği alanları.</summary>
public interface IPlanContentRequest
{
    string Title { get; }
    string Type { get; }
    /// <summary>"HH:mm"; "gün içinde" planlarında <see cref="End"/> ile birlikte boş.</summary>
    string? Start { get; }
    string? End { get; }
    string? Note { get; }
    Guid? LinkedBookId { get; }
    string? LinkedBookTitle { get; }
    string? SourceRecordId { get; }
    string? SourceModuleKey { get; }
    string? SourceLabel { get; }
    string? ExamType { get; }
    /// <summary>Geçerli <see cref="PlanTargetUnit"/> değeri; <see cref="TargetValue"/> ile birlikte verilir.</summary>
    string? TargetUnit { get; }
    int? TargetValue { get; }
    /// <summary>Gösterilen kategori (ör. "Kitaplar"); boşsa istemci bağlı modülden türetir.</summary>
    string? Category { get; }
}
