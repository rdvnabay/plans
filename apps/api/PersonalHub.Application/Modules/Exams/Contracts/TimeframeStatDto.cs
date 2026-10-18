namespace PersonalHub.Application.Modules.Exams.Contracts;

public record TimeframeStatDto(
    string Label, string DateKey, int Minutes, int Questions,
    int Correct, int Incorrect, double NetScore);
