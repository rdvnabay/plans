using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Domain.Exams;

/// <summary>
/// Net score rule: in LGS three wrong answers cancel one correct answer, in every other exam four do. A net never
/// drops below zero, as in the mobile preview (packages/shared calculateExamNet).
/// </summary>
public static class ExamNetRule
{
    private const double LgsWrongAnswersPerCorrect = 3d;
    private const double DefaultWrongAnswersPerCorrect = 4d;
    private const int NetDecimals = 2;

    /// <summary>
    /// Net score rounded to two decimals, never below zero. A session whose exam type is unknown uses the four-wrong rule.
    /// </summary>
    public static double Calculate(ExamType? examType, int correct, int incorrect) =>
        Math.Max(0, Round(correct - incorrect / WrongAnswersPerCorrect(examType)));

    /// <summary>Sum of net scores rounded to two decimals, so floating-point residue does not reach the client.</summary>
    public static double Total(IEnumerable<double> nets) => Round(nets.Sum());

    /// <summary>A net value rounded to two decimals.</summary>
    public static double Round(double net) => Math.Round(net, NetDecimals);

    /// <summary>
    /// Net score of a study session. Only exam sessions have a net; a missing count is zero, as in the exam summaries,
    /// and an exam session that recorded neither count has no net.
    /// </summary>
    public static double? ForSession(StudySession session, ExamType? examType) =>
        session.ModuleType == ModuleType.Exam && (session.CorrectCount.HasValue || session.IncorrectCount.HasValue)
            ? Calculate(examType, session.CorrectCount ?? 0, session.IncorrectCount ?? 0)
            : null;

    private static double WrongAnswersPerCorrect(ExamType? examType) =>
        examType == ExamType.Lgs ? LgsWrongAnswersPerCorrect : DefaultWrongAnswersPerCorrect;
}
