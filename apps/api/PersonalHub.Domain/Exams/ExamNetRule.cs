namespace PersonalHub.Domain.Exams;

/// <summary>Net score rule: in LGS three wrong answers cancel one correct answer, in every other exam four do.</summary>
public static class ExamNetRule
{
    private const double LgsWrongAnswersPerCorrect = 3d;
    private const double DefaultWrongAnswersPerCorrect = 4d;

    /// <summary>Net score rounded to two decimals. A session whose exam type is unknown uses the four-wrong rule.</summary>
    public static double Calculate(ExamType? examType, int correct, int incorrect) =>
        Math.Round(correct - incorrect / WrongAnswersPerCorrect(examType), 2);

    private static double WrongAnswersPerCorrect(ExamType? examType) =>
        examType == ExamType.Lgs ? LgsWrongAnswersPerCorrect : DefaultWrongAnswersPerCorrect;
}
