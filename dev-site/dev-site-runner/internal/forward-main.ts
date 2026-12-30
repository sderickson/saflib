/**
 * Passes connections on to a running product's web server, `caddy` on the
 * job's network, and nowhere else. Runs in a container (see `publishArgs`
 * and `forwardInAgentArgs`).
 */
import net from "node:net";

net
  .createServer((from) => {
    const to = net.connect(80, "caddy");
    from.pipe(to).pipe(from);
    from.on("error", () => to.destroy());
    to.on("error", () => from.destroy());
  })
  .listen(Number(process.env.FORWARD_PORT), process.env.FORWARD_HOST);
