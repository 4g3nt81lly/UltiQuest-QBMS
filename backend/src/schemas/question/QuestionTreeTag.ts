export default interface IQuestionTreeTag {
	root: IQuestionTreeTagNode;
}

export interface IQuestionTreeTagNode {
	name: string;
	description?: string;
	children: IQuestionTreeTagNode[];
}
