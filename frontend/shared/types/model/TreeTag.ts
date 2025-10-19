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

export type NewTreeTagNodePayload = {
	name: string;
	description?: string;
	children: TagTreeEditPayload[];
	metadata?: ITreeTagMetadata;
};

export type EditTreeTagNodePayload = {
	id: string;
	name?: string;
	description?: string;
	children: TagTreeEditPayload[];
	metadata?: ITreeTagMetadata;
};

export type TagTreeEditPayload = NewTreeTagNodePayload | EditTreeTagNodePayload;
