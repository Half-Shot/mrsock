import { readFile, stat } from "node:fs/promises";
import type { ServerOptions } from "node:https";

export async function getOrCreateTls(): Promise<Pick<ServerOptions, "cert"|"key">> {
    // TODO: Configure this path
    try {
        await stat("key.pem", { });
        await stat("cert.pem", { });
    } catch (ex: any) {
        if (ex.code !== 'ENOENT') {
            throw ex;
        }
        // TODO: Autogenerate
    }

    const key = await readFile("./key.pem");
    const cert = await readFile("./cert.pem");

    return {
        key,
        cert
    }
}