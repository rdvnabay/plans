namespace PersonalHub.Application.Modules.Dashboard.Contracts;

public record LifeBalanceRadarDto(
    string Dimension,       // e.g. "Akademik (Sınav)", "Entelektüel (Kitap)", "Dil & Hafıza", "Fiziksel (Spor)", "Manevi (İslam)", "Mesleki (Yazılım)"
    int Score,              // 0-100
    int Minutes
);
