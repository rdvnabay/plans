using System.Net;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.Options;

namespace PersonalHub.Api.Configuration;

public static class ReverseProxyServiceCollectionExtensions
{
    /// <summary>
    /// Behind a TLS-terminating proxy, restores the client IP (per-IP rate limits) and scheme (HSTS, HTTPS redirect).
    /// </summary>
    public static IServiceCollection AddPersonalHubReverseProxy(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddOptions<ReverseProxyOptions>()
            .Bind(configuration.GetSection(ReverseProxyOptions.SectionName))
            .Validate(ReverseProxyOptions.AreAddressesValid, "ReverseProxy:KnownProxies must be IP addresses and ReverseProxy:KnownNetworks CIDR ranges.")
            .ValidateOnStart();

        services.AddOptions<ForwardedHeadersOptions>()
            .Configure<IOptions<ReverseProxyOptions>>((forwarded, proxy) =>
            {
                forwarded.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
                var configured = proxy.Value;
                if (configured.KnownProxies.Length == 0 && configured.KnownNetworks.Length == 0)
                    return;

                forwarded.KnownProxies.Clear();
                forwarded.KnownIPNetworks.Clear();
                foreach (var address in configured.KnownProxies)
                    forwarded.KnownProxies.Add(IPAddress.Parse(address));
                foreach (var network in configured.KnownNetworks)
                    forwarded.KnownIPNetworks.Add(System.Net.IPNetwork.Parse(network));
            });

        return services;
    }
}
