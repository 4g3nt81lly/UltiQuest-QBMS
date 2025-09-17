import AdmZip from 'adm-zip';
import fs from 'fs-extra';
import JSZip from 'jszip';
import { resolve as resolvePath } from 'path';
import { v4 as uuid } from 'uuid';
import { PL_COURSE_QUESTIONS_DIR } from '~/shared/Environment';

export default async function extractQuestionsArchive(
	binary: any
): Promise<{ questionsDir: string; qidPrefix: string }> {
	let qidPrefix: string, targetDir: string;
	do {
		qidPrefix = uuid();
		targetDir = resolvePath(PL_COURSE_QUESTIONS_DIR, qidPrefix);
	} while (fs.existsSync(targetDir));

	const jsZip = await new JSZip().loadAsync(binary);
	const questionsDir = jsZip.folder('questions');
	const questionsArchive = await questionsDir!.generateAsync({ type: 'nodebuffer' });
	const admZip = new AdmZip(questionsArchive);

	const info = { questionsDir: targetDir, qidPrefix };
	return new Promise((resolve, reject) => {
		admZip.extractAllToAsync(targetDir, false, false, (error) => {
			error ? reject(error) : resolve(info);
		});
	});
}
