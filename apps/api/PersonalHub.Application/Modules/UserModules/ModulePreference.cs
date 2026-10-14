namespace PersonalHub.Application.Modules.UserModules;

public sealed record ModuleDefinition(string Key, string Name, string Description, string Route, bool IsCore, bool EnabledByDefault);

public sealed record ModulePreference(string Key, bool IsEnabled);

public static class ModuleCatalog
{
    public const string PreferenceVersionMarker = "__module_preferences_v2";

    public static IReadOnlyList<ModuleDefinition> All { get; } =
    [
        new("dashboard", "Genel Bakış", "Günlük ilerlemenizi tek ekranda görün.", "/", true, true),
        new("goals", "Hedefler", "Kişisel hedeflerinizi ve ilerlemenizi takip edin.", "/goals", true, true),
        new("settings", "Ayarlar", "Uygulama ve modül tercihlerinizi yönetin.", "/settings", true, true),
        new("daily-flow", "Günlük Akış", "Gün içi planınızı ve modül kayıtlarınızı zaman çizelgesinde görün.", "/daily-flow", false, true),
        new("exams", "Sınav Hazırlık", "Ders, konu ve deneme performansınızı izleyin.", "/exams", false, true),
        new("library", "Kitap Rafı", "Okuma listenizi ve kitap ilerlemenizi yönetin.", "/library", false, true),
        new("language", "Dil Öğrenme", "Kelime çalışmalarınızı ve tekrarlarınızı takip edin.", "/language", false, true),
        new("sports", "Spor Takibi", "Antrenman ve aktivite kayıtlarınızı izleyin.", "/sports", false, true),
        new("health", "Sağlık & Aktivite", "Günlük adım ve kilo takibinizi yönetin.", "/health", false, true),
        new("budget", "Bütçe & Harcamalar", "Gelir ve giderlerinizi düzenleyin.", "/budget", false, true),
        new("islam", "İslami Gelişim", "İbadet ve öğrenme takibinizi yönetin.", "/islam", false, true),
        new("tech", "Yazılım & YZ", "Teknoloji öğrenme yol haritanızı izleyin.", "/tech", false, true),
    ];

    public static IReadOnlyList<ModulePreference> Defaults => All.Select(module => new ModulePreference(module.Key, module.EnabledByDefault)).ToArray();
}
