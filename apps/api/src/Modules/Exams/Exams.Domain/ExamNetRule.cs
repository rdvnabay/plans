namespace PersonalHub.Modules.Exams.Domain;

public static class ExamNetRule
{
    private const double LgsWrongAnswersPerCorrect = 3d;
    private const double DefaultWrongAnswersPerCorrect = 4d;
    private const int NetDecimals = 2;
    public static double Calculate(ExamType? examType, int correct, int incorrect) =>
        Math.Max(0, Round(correct - incorrect / (examType == ExamType.Lgs ? LgsWrongAnswersPerCorrect : DefaultWrongAnswersPerCorrect)));
    public static double Total(IEnumerable<double> nets) => Round(nets.Sum());
    public static double Round(double net) => Math.Round(net, NetDecimals);
}
