using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Language.Contracts;

public sealed record CreateLanguageProfileRequest(
    string LanguageCode,
    string LanguageName,
    string CurrentLevel,
    string? Flag);

public sealed record CreateVocabularyCardRequest(
    string LanguageCode,
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic);

public sealed record UpdateVocabularyCardRequest(
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic);

public sealed record ReviewCardRequest(ReviewResult Result);

public sealed record VocabularyCardDto(
    Guid Id,
    string LanguageCode,
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic,
    double EasinessFactor,
    int IntervalDays,
    int Repetitions,
    DateTime NextReviewAt,
    bool IsDue);

public sealed record LanguageProfileDto(
    Guid Id,
    string LanguageCode,
    string LanguageName,
    string Flag,
    string CurrentLevel,
    int ListeningScore,
    int ReadingScore,
    int WritingScore,
    int SpeakingScore,
    int TotalWords,
    int DueWordsCount,
    int TotalStudyMinutes);

public sealed record RecordLanguageSessionRequest(
    int DurationMinutes,
    string ActivityType,
    string? Notes,
    // Geçmiş güne kayıt; verilmezse şimdiki zaman. Eski istemciler bu alanı göndermez.
    DateTimeOffset? SessionDate = null,
    // Karşılanan günlük plan bloğu; eski istemciler göndermez.
    Guid? PlanBlockId = null);
