import type { Nullable } from '~/types/utility';

export type PLSyncCoursesJobSequence = {
	jobSequenceId: `${number}`;
	token: string;
	jobCount: 1;
	jobs: [
		{
			id: `${number}`;
			status: 'Running' | 'Success' | 'Error';
			token: string;
		},
	];
};

export type PLQuestionData = {
	id: string;
	qid: string;
	title: string;
	sync_errors?: Nullable<string>;
	sync_warnings?: Nullable<string>;
	grading_method: 'Internal' | 'External';
	external_grading_image: Nullable<string>;
	display_type: 'v3' | string;
	open_issue_count: number;
	topic: {
		color: string;
		course_id: string;
		description: string;
		id: string;
		implicit: boolean;
		json_comment: string | null;
		name: string;
		number: number;
	};
	tags: Nullable<PLQuestionData['topic'][]>;
	share_publicly: boolean;
	share_source_publicly: boolean;
	sharing_sets?: Nullable<
		{
			course_id: string;
			description: Nullable<string>;
			id: string;
			name: Nullable<string>;
		}[]
	>;
	assessments?: Nullable<{
		assessment_id: string;
		color: string;
		course_instance_id: string;
		label: string;
		share_source_publicly: boolean;
	}>;
};
