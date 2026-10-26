namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record QuranReadingProgressDto(
    int CurrentKhatmNumber,
    int CompletedKhatms,
    int LastPage,
    int CurrentJuzNumber,
    IReadOnlyList<int> CompletedJuzNumbers,
    int TotalPages);
