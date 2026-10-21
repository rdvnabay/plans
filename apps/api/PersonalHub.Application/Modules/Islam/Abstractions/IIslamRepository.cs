using PersonalHub.Domain.Islam;

namespace PersonalHub.Application.Modules.Islam.Abstractions;

/// <summary>İslami müfredat ve çalışma notları. Yazımlar kaydedilmez; <c>IUnitOfWork</c> ile yazılır.</summary>
public interface IIslamRepository
{
    Task<IReadOnlyList<IslamCategory>> GetCurriculumAsync(CancellationToken cancellationToken = default);
    /// <summary>Kategoriyi konularıyla izlenen halde yükler; değişiklik <c>IUnitOfWork</c> ile yazılır.</summary>
    Task<IslamCategory?> GetCategoryWithTopicsAsync(string categoryId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<IslamStudyNote>> GetNotesAsync(string userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<IslamStudyNote>> GetNotesByTopicAsync(string userId, string topicId, CancellationToken cancellationToken = default);
    /// <summary>Kullanıcının notunu izlenen halde yükler; başkasının notu için <c>null</c>.</summary>
    Task<IslamStudyNote?> GetNoteAsync(string userId, Guid noteId, CancellationToken cancellationToken = default);
    void AddNote(IslamStudyNote note);
    void RemoveNote(IslamStudyNote note);
}
