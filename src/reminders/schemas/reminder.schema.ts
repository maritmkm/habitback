import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export enum ReminderType {
  HABIT = 'habit',
  TASK = 'task',
}

@Schema({ timestamps: true })
export class Reminder extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, enum: Object.values(ReminderType) })
  type: ReminderType;

  @Prop({ type: MongooseSchema.Types.ObjectId, required: true, index: true })
  referenceId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, index: true })
  scheduledTime: Date;

  @Prop({ default: false, index: true })
  isTriggered: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export type ReminderDocument = Reminder & Document;
export const ReminderSchema = SchemaFactory.createForClass(Reminder);
