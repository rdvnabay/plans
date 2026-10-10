using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.DTOs;

public record CreateVocabularyCardRequest(
    string LanguageCode,
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic
);

public record UpdateVocabularyCardRequest(
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic
);

public record ReviewCardRequest(
    ReviewResult Result
);

public record VocabularyCardDto(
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
    bool IsDue
);

public record LanguageProfileDto(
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
    int TotalStudyMinutes
);

public record RecordLanguageSessionRequest(
    int DurationMinutes,
    string ActivityType, // reading, listening, speaking, flashcards
    string? Notes
);
