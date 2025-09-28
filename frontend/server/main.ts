import server from './server.ts';

async function terminate() {
	try {
		await server.stop();
		process.exit(0);
	} catch {
		return;
	}
}
process.once('SIGINT', terminate);
process.once('SIGTERM', terminate);

server.start();
