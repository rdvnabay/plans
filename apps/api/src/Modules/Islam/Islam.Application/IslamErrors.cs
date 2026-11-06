using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Islam.Application;

/// <summary>Islam modülünün kararlı hata kodları.</summary>
public static class IslamErrors
{
    public static readonly Error CategoryNotFound =
        new("Islam.Category.NotFound", "The Islam category was not found.", ErrorType.NotFound);

    public static readonly Error TopicNotFound =
        new("Islam.Topic.NotFound", "The Islam topic was not found.", ErrorType.NotFound);

    public static readonly Error StudyNoteNotFound =
        new("Islam.StudyNote.NotFound", "The Islam study note was not found.", ErrorType.NotFound);

    public static readonly Error QuranReadingProgressNotFound =
        new("Islam.QuranReadingProgress.NotFound", "The Quran reading progress record was not found.", ErrorType.NotFound);
}
