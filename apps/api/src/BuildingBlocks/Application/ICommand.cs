namespace PersonalHub.BuildingBlocks.Application;

/// <summary>Marker for use case commands without a return value.</summary>
public interface ICommand
{
}

/// <summary>Marker for use case commands that return a typed result (such as a new entity ID).</summary>
public interface ICommand<out TResult>
{
}
