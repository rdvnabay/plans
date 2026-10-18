using System.Net;

namespace PersonalHub.Api.Configuration;

/// <summary>
/// Proxies whose X-Forwarded-For/Proto headers are trusted. Empty means only loopback is trusted (framework default).
/// </summary>
public sealed class ReverseProxyOptions
{
    public const string SectionName = "ReverseProxy";

    public string[] KnownProxies { get; set; } = [];

    /// <summary>CIDR ranges, e.g. 10.0.0.0/8.</summary>
    public string[] KnownNetworks { get; set; } = [];

    public static bool AreAddressesValid(ReverseProxyOptions options) =>
        options.KnownProxies.All(static proxy => IPAddress.TryParse(proxy, out _)) &&
        options.KnownNetworks.All(static network => IPNetwork.TryParse(network, out _));
}
