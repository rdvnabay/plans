namespace PersonalHub.Modules.Exams.Contracts;

public static class ExamTypeKeys
{
    public const string Tyt = "tyt";
    public const string Ayt = "ayt";
    public const string Kpss = "kpss";
    public const string Lgs = "lgs";
    public static IReadOnlyList<string> All { get; } = [Tyt, Ayt, Kpss, Lgs];
}

public interface IExamStudyInsightsApi
{
    Task<IReadOnlyDictionary<string, string>> GetExamTypeKeysAsync(IReadOnlyCollection<string> topicIds, string userId, CancellationToken cancellationToken = default);
    double? CalculateSessionNet(bool isExam, int? correct, int? incorrect, string? examTypeKey);
}
