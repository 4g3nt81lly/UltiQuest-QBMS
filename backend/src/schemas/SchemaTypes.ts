export interface ISendableSchema<T> {
	toData(...args: any[]): T;
}

export interface ITimestamped {
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

// FIXME: Dates are currently casted to string when sent to client
export interface ITimestampedSchema extends ITimestamped {}
