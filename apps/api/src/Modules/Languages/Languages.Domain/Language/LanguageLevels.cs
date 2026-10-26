namespace PersonalHub.Domain.Language;

/// <summary>CEFR levels plus native speaker, as stored on a language profile.</summary>
public static class LanguageLevels
{
    public const string A1 = "A1";
    public const string A2 = "A2";
    public const string B1 = "B1";
    public const string B2 = "B2";
    public const string C1 = "C1";
    public const string C2 = "C2";
    public const string Native = "Native";

    public const string Default = A1;

    public static IReadOnlyList<string> All { get; } = [A1, A2, B1, B2, C1, C2, Native];
}
