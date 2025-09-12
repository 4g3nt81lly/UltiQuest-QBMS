export default interface IQuestionTreeTag {
    readonly root: IQuestionTreeTagNode;
}

export interface IQuestionTreeTagNode {
    readonly name: string;
    readonly description: string;
    readonly children: IQuestionTreeTagNode[];
}
