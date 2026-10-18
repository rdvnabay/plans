namespace PersonalHub.Application.Modules.Language.Contracts;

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
