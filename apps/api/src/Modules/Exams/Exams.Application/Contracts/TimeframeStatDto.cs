namespace PersonalHub.Modules.Exams.Application.Contracts;

public record TimeframeStatDto(
    string Label, string DateKey, int Minutes, int Questions,
    int Correct, int Incorrect, double NetScore);
