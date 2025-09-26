export interface Position {
	x: number;
	y: number;
}

export type Dimension = Position;

export interface Size {
	width: number;
	height: number;
}

export type Frame = Position & Size;
