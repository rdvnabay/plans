namespace PersonalHub.Modules.Exams.Application;

public sealed class ExamAccessDeniedException(string message) : Exception(message);
