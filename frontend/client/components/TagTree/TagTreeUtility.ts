import type { Size } from '@shared/types/layout';
import { useContext } from 'react';
import { TagTreeControllerContext } from './TagTreeControllerContext';

export const useTagTreeController = () => useContext(TagTreeControllerContext)!;

const GLYPH_WIDTH = 20,
	GLYPH_HEIGHT = 22;
const NODE_PADDING_X = 7,
	NODE_PADDING_Y = 4;
const NODE_MAX_WIDTH = 120;

export function getTextBoxSize(text: string): Size {
	let textWidth = text.length * GLYPH_WIDTH;
	let textHeight = GLYPH_HEIGHT;
	if (textWidth > NODE_MAX_WIDTH) {
		// wrap text
		textHeight *= Math.floor(textWidth / NODE_MAX_WIDTH);
		textWidth = NODE_MAX_WIDTH;
	}
	textWidth += NODE_PADDING_X * 2;
	textHeight += NODE_PADDING_Y * 2;
	return { width: textWidth, height: textHeight };
}
