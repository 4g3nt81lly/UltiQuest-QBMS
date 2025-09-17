import express from 'express';
import fs from 'fs-extra';
import Server from '~/Server';
import { connectMongoDB, disconnectMongoDB } from './database';
import syncPrairieLearn from './routers/api/v1/course/import/prairielearn/syncCourses';
import { PL_COURSE_QUESTIONS_DIR } from './shared/Environment';

export default class App {
	private app: express.Application;
	private server: Server;

	public constructor() {
		this.app = express();
		this.server = new Server(this.app);
	}

	public async start() {
		try {
			await fs.emptyDir(PL_COURSE_QUESTIONS_DIR);

			await syncPrairieLearn();
			console.log('📍 Initialized PrairieLearn.');

			await connectMongoDB();
			await this.server.start();

			process.on('SIGINT', () => this.stop());
			process.on('SIGTERM', () => this.stop());
		} catch (error) {
			console.error('❌ Fatal error:', error);
			process.exit(1);
		}
	}

	public async stop() {
		try {
			this.server.stop();
			await disconnectMongoDB();
		} finally {
			console.log('🛑 Server stopped!');
			process.exit(0);
		}
	}
}
