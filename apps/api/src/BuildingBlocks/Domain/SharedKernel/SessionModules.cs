namespace PersonalHub.BuildingBlocks.Domain.SharedKernel;

/// <summary>
/// The modules that goals, the dashboard and export work with. Keys are stored in goals and returned by the API.
/// Callers choose their own key comparison.
/// </summary>
public static class SessionModules
{
    public const string ExamKey = "exam";
    public const string LibraryKey = "library";
    public const string LanguageKey = "language";
    public const string SportsKey = "sports";
    public const string IslamKey = "islam";
    public const string TechKey = "tech";

    /// <summary>In dashboard display order.</summary>
    public static IReadOnlyList<SessionModule> All { get; } =
    [
        new(ModuleType.Exam, ExamKey, "Sınav Hazırlık"),
        new(ModuleType.Library, LibraryKey, "Kitap Rafı"),
        new(ModuleType.Language, LanguageKey, "Dil Öğrenme"),
        new(ModuleType.Sports, SportsKey, "Spor Takibi"),
        new(ModuleType.Islam, IslamKey, "İslami Gelişim"),
        new(ModuleType.Tech, TechKey, "Yazılım & YZ"),
    ];
}
