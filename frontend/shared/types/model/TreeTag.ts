export interface ITreeTagNode {
    id: string;
    name: string;
    description: string;
    metadata: ITreeTagMetadata;
}

export type ITreeTagMetadata = {};

export interface ICourseTagTreeNode {
	node: ITreeTagNode;
	children: ICourseTagTreeNode[];
}
