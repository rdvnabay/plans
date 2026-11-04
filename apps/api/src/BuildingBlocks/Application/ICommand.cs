namespace PersonalHub.BuildingBlocks.Application;

public interface ICommand { }

public interface ICommand<out TResult> : ICommand { }
