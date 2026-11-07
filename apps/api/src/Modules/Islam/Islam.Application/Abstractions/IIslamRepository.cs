using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Application.Abstractions;

/// <summary>İslami müfredat ve çalışma notları. Yazımlar kaydedilmez; <c>IUnitOfWork</c> ile yazılır.</summary>
internal interface IIslamRepository
{
    Task<IReadOnlyList<IslamCategory>> GetCurriculumAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<IslamStudyNote>> GetNotesAsync(string userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<IslamStudyNote>> GetNotesByTopicAsync(string userId, IslamTopicId topicId, CancellationToken cancellationToken = default);
    /// <summary>Kullanıcının notunu izlenen halde yükler; başkasının notu için <c>null</c>.</summary>
    Task<IslamStudyNote?> GetNoteAsync(string userId, IslamStudyNoteId noteId, CancellationToken cancellationToken = default);
    void AddNote(IslamStudyNote note);
    void RemoveNote(IslamStudyNote note);
}
