namespace PersonalHub.Domain.Exams;

/// <summary>Exam type values stored in the user's exam preparation preference and returned by the API.</summary>
public static class ExamTypeKeys
{
    public const string Tyt = "tyt";
    public const string Ayt = "ayt";
    public const string Kpss = "kpss";
    public const string Lgs = "lgs";

    public static IReadOnlyList<string> All { get; } = [Tyt, Ayt, Kpss, Lgs];
}
