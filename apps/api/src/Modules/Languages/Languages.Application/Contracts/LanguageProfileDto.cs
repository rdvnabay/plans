namespace PersonalHub.Modules.Languages.Application.Contracts;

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
