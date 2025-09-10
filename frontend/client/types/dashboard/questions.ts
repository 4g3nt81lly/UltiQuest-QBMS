export type Questions = IQuestion[];

export enum QuestionType {
	PRAIRIELEARN = 0,
}

export interface IQuestion {
    id: string;
    title: string;
    type: QuestionType;
    inputTags: string[];
    /* TODO: outputTags */
}
