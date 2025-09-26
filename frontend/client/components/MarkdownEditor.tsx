import {
	BlockTypeSelect,
	BoldItalicUnderlineToggles,
	ChangeCodeMirrorLanguage,
	codeBlockPlugin,
	codeMirrorPlugin,
	CodeToggle,
	ConditionalContents,
	CreateLink,
	diffSourcePlugin,
	DiffSourceToggleWrapper,
	headingsPlugin,
	HighlightToggle,
	InsertCodeBlock,
	InsertThematicBreak,
	linkDialogPlugin,
	linkPlugin,
	listsPlugin,
	ListsToggle,
	markdownShortcutPlugin,
	MDXEditor,
	quotePlugin,
	Separator,
	StrikeThroughSupSubToggles,
	tablePlugin,
	thematicBreakPlugin,
	toolbarPlugin,
	UndoRedo,
} from '@mdxeditor/editor';
import ClientComponent from './ClientComponent';
import './mdx-view.css';

const supportedCodeBlockLanguages: Record<string, string> = {
	html: 'HTML',
	css: 'CSS',
	js: 'JavaScript',
	ts: 'TypeScript',
	json: 'JSON',
	c: 'C',
	cpp: 'C++',
	csharp: 'C#',
	cmake: 'CMake',
	java: 'Java',
	python: 'Python',
	r: 'R',
	swift: 'Swift',
	objectivec: 'Objective-C',
	ruby: 'Ruby',
	bash: 'Bash',
	php: 'PHP',
	sql: 'SQL',
	text: 'Plain Text',
	fortran: 'Fortran',
	go: 'Golang',
	haskell: 'Haskell',
	tex: 'TeX',
	md: 'Markdown',
	xml: 'XML',
};

export type MarkdownEditorProps = {
	contentRef: React.RefObject<string>;
	readOnly?: boolean;
	overflow?: 'scroll' | 'wrap';
	endDecorator?: React.ReactNode;
};

// TODO: Test error handling with invalid MD syntaxes

export default function MarkdownView(props: MarkdownEditorProps) {
	const { contentRef, readOnly = true, overflow = 'wrap', endDecorator = <></> } = props;
	const plugins = getMarkdownPlugins({ readOnly, overflow });

	return (
		<ClientComponent>
			{readOnly ? (
				<div>
					<MDXEditor
						key="readonly-mdx-editor"
						markdown={contentRef.current}
						readOnly={true}
						plugins={plugins}
						contentEditableClassName="mdx-view p-0!"
					/>
				</div>
			) : (
				<div className="rounded-2xl bg-gray-50 p-3">
					<MDXEditor
						key="editable-mdx-editor"
						markdown={contentRef.current}
						onChange={(newContent) => (contentRef.current = newContent)}
						autoFocus={true}
						plugins={plugins}
						contentEditableClassName="mdx-view"
					/>
					{endDecorator}
				</div>
			)}
		</ClientComponent>
	);
}

function getMarkdownPlugins(options: Pick<MarkdownEditorProps, 'readOnly' | 'overflow'>) {
	const { readOnly, overflow } = options;
	const plugins = [
		headingsPlugin(),
		quotePlugin(),
		listsPlugin(),
		linkPlugin(),
		linkDialogPlugin(),
		thematicBreakPlugin(),
		tablePlugin(),
		markdownShortcutPlugin(),
		codeBlockPlugin({ defaultCodeBlockLanguage: 'java' }),
		codeMirrorPlugin({ codeBlockLanguages: supportedCodeBlockLanguages }),
	];
	if (!readOnly) {
		plugins.push(
			diffSourcePlugin({ viewMode: 'rich-text' }),
			toolbarPlugin({
				toolbarClassName:
					overflow === 'wrap' ? '[&>div:first-child]:flex-wrap' : 'overflow-x-scroll',
				toolbarContents: () => (
					<ConditionalContents
						options={[
							{
								when: (editor) => editor?.editorType === 'codeblock',
								contents: () => <ChangeCodeMirrorLanguage />,
							},
							{
								fallback: () => (
									<DiffSourceToggleWrapper options={['rich-text', 'source']}>
										<UndoRedo />

										<Separator />

										<BoldItalicUnderlineToggles />
										<CodeToggle />
										<CreateLink />
										<HighlightToggle />

										<Separator />

										<StrikeThroughSupSubToggles />

										<Separator />

										<ListsToggle />

										<Separator />

										<BlockTypeSelect />
										<InsertThematicBreak />
										<InsertCodeBlock />
									</DiffSourceToggleWrapper>
								),
							},
						]}
					/>
				),
			})
		);
	}
	return plugins;
}
