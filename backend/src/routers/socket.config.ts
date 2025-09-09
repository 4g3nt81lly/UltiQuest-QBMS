import type { SocketConfig } from '~/types/socket';

export default {
	name: '/',
	listeners: {
		'echo': (info, io, socket, message: string) => {
			console.log(`Socket received echo event from client: "${message}".`);
			return 'Success';
		},
	},
	namespaces: [],
} satisfies SocketConfig as SocketConfig;
