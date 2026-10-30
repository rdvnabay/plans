namespace PersonalHub.BuildingBlocks.Application;

/// <summary>Sonuç döndürmeyen, durum değiştiren use case işareti.</summary>
public interface ICommand { }

/// <summary>Yeni kimlik döndüren, durum değiştiren use case işareti.</summary>
public interface ICommand<TResult> { }
